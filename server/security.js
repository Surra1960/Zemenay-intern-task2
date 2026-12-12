import crypto from "node:crypto";
import { getPassSecret } from "./config.js";
import { query } from "./db.js";

const VALID_ROLES = new Set([
  "",
  "designer",
  "engineer",
  "founder",
  "recruiter",
  "friend",
  "curious",
]);

const VALID_INKS = new Set(["blue", "orange", "pink", "green", "purple"]);

// Allowlists site content paths to prevent arbitrary key injection in path_stats
const VALID_PATH_RE = /^\/(?:|about|play|notes|notes\/[a-z0-9-]+|work\/[a-z0-9-]+)$/;

export class SecretNotConfiguredError extends Error {
  constructor() {
    super("PASS_HMAC_SECRET (minimum 16 characters) is not configured.");
    this.name = "SecretNotConfiguredError";
    this.statusCode = 503;
  }
}

function requireSecret() {
  const secret = getPassSecret();
  if (!secret) {
    throw new SecretNotConfiguredError();
  }
  return secret;
}

export function formatPassId(visitorNumber) {
  const secret = requireSecret();
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const digest = crypto
    .createHmac("sha256", secret)
    .update(`pass-id:${visitorNumber}`)
    .digest();
  let out = "";
  for (let i = 0; i < 8; i += 1) {
    if (i === 4) out += "-";
    out += alphabet[digest[i] % alphabet.length];
  }
  return out;
}

function canonicalPassPayload({ number, ink, sky, name, role, first, visits }) {
  return [
    String(number),
    String(ink || "blue"),
    String(sky ?? 0),
    String(name || ""),
    String(role || ""),
    String(first || ""),
    String(visits || 1),
  ].join("|");
}

export function signPassParams(fields) {
  const secret = requireSecret();
  const payload = canonicalPassPayload(fields);
  return crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url")
    .slice(0, 22);
}

export function verifyPassSignature(fields, providedToken) {
  if (!providedToken || typeof providedToken !== "string" || providedToken.length > 128) {
    return false;
  }
  const expected = signPassParams(fields);
  // Compare fixed-length SHA-256 digests so timingSafeEqual never leaks token length
  const expectedDigest = crypto.createHash("sha256").update(expected, "utf8").digest();
  const providedDigest = crypto.createHash("sha256").update(providedToken, "utf8").digest();
  return crypto.timingSafeEqual(expectedDigest, providedDigest);
}

export function sanitizePassFields(body = {}) {
  const rawName = typeof body.name === "string" ? body.name : "";
  // Strip C0 control chars while preserving Unicode letters/punctuation
  const name = rawName
    .split("")
    .filter((ch) => ch.charCodeAt(0) >= 32 && ch.charCodeAt(0) !== 127)
    .join("")
    .trim()
    .slice(0, 48);
  const role =
    typeof body.role === "string" && VALID_ROLES.has(body.role)
      ? body.role
      : "";
  const ink =
    typeof body.ink === "string" && VALID_INKS.has(body.ink)
      ? body.ink
      : "blue";
  const skyNum = Number(body.sky);
  const sky = Number.isInteger(skyNum) && skyNum >= 0 && skyNum <= 20 ? skyNum : 0;
  return { name, role, ink, sky };
}

export function sanitizeFirstDate(rawFirst) {
  if (typeof rawFirst === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawFirst.trim())) {
    return rawFirst.trim();
  }
  return "";
}

export function sanitizeVisits(rawVisits) {
  const n = Number(rawVisits);
  if (Number.isInteger(n) && n >= 1 && n <= 1_000_000) return n;
  return 1;
}

export function isValidContentPath(cleanPath) {
  return typeof cleanPath === "string" && cleanPath.length <= 120 && VALID_PATH_RE.test(cleanPath);
}

// Memory fallback rate-limit map with bounded size for unit checks without DB
const memoryBuckets = new Map();

function checkMemoryRateLimit(bucketKey, limit, windowMs) {
  const now = Date.now();
  if (memoryBuckets.size > 5000) {
    for (const [key, entry] of memoryBuckets) {
      if (now > entry.resetAt) memoryBuckets.delete(key);
    }
  }
  const entry = memoryBuckets.get(bucketKey) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  memoryBuckets.set(bucketKey, entry);
  return {
    allowed: entry.count <= limit,
    retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
  };
}

export async function checkRateLimit(clientIp, scope = "api", limit = 120, windowMs = 60_000) {
  const hashKey = getPassSecret() || "andreas-rate-limit-salt";
  const ipHash = crypto
    .createHmac("sha256", hashKey)
    .update(`${scope}:${clientIp || "unknown"}`)
    .digest("hex")
    .slice(0, 32);
  const bucketKey = `${scope}:${ipHash}`;
  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));

  try {
    const result = await query(
      `INSERT INTO rate_limits (bucket_key, hits, reset_at)
       VALUES ($1, 1, NOW() + ($2 * INTERVAL '1 second'))
       ON CONFLICT (bucket_key) DO UPDATE
       SET
         hits = CASE
           WHEN rate_limits.reset_at <= NOW() THEN 1
           ELSE rate_limits.hits + 1
         END,
         reset_at = CASE
           WHEN rate_limits.reset_at <= NOW() THEN NOW() + ($2 * INTERVAL '1 second')
           ELSE rate_limits.reset_at
         END
       RETURNING hits, GREATEST(1, CEIL(EXTRACT(EPOCH FROM (reset_at - NOW()))))::INTEGER AS retry_after`,
      [bucketKey, windowSeconds]
    );

    const row = result.rows?.[0];
    // Periodically prune stale buckets (~2% of writes)
    if (row && row.hits % 50 === 0) {
      query("DELETE FROM rate_limits WHERE reset_at < NOW() - INTERVAL '5 minutes'").catch(
        () => {}
      );
    }

    return {
      allowed: (row?.hits ?? 1) <= limit,
      retryAfterSec: row?.retry_after ?? windowSeconds,
    };
  } catch {
    return checkMemoryRateLimit(bucketKey, limit, windowMs);
  }
}

export function resetMemoryRateLimitsForTests() {
  memoryBuckets.clear();
}
