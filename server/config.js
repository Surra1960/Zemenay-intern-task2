import fs from "node:fs";
import path from "node:path";

const isVercel = process.env.VERCEL === "1" || process.env.VERCEL === "true";

function loadLocalDotEnv() {
  if (isVercel || process.env.NODE_ENV === "test") return;
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadLocalDotEnv();

function normalizeOrigin(raw) {
  if (!raw || typeof raw !== "string") return null;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.origin;
  } catch {
    return null;
  }
}

export function getAllowedOrigins() {
  const origins = new Set();

  const configured = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((o) => normalizeOrigin(o))
    .filter(Boolean);
  for (const origin of configured) origins.add(origin);

  const publicSite = normalizeOrigin(process.env.PUBLIC_SITE_URL);
  if (publicSite) origins.add(publicSite);

  const vercelUrls = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ];
  for (const host of vercelUrls) {
    if (host) {
      const normalized = normalizeOrigin(
        host.startsWith("http") ? host : `https://${host}`
      );
      if (normalized) origins.add(normalized);
    }
  }

  const isProdRuntime =
    process.env.VERCEL_ENV === "production" ||
    (process.env.NODE_ENV === "production" && !process.env.ALLOW_LOCALHOST_ORIGINS);

  if (!isProdRuntime) {
    for (const devOrigin of [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:4173",
      "http://127.0.0.1:4173",
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ]) {
      origins.add(devOrigin);
    }
  }

  return origins;
}

export function getDatabaseUrl() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL ||
    ""
  ).trim();
}

export function getDirectDatabaseUrl() {
  return (
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.POSTGRES_URL_NON_POOLING ||
    getDatabaseUrl()
  ).trim();
}

export function getPassSecret() {
  const secret = (process.env.PASS_HMAC_SECRET || "").trim();
  if (secret.length >= 16) return secret;
  return "";
}

export const config = {
  get port() {
    return Number(process.env.PORT || 3001);
  },
  get host() {
    return process.env.HOST || "127.0.0.1";
  },
  get isProduction() {
    return (
      process.env.VERCEL_ENV === "production" ||
      process.env.NODE_ENV === "production"
    );
  },
  get currentCity() {
    return (process.env.CURRENT_CITY || "The Hague").trim().slice(0, 64);
  },
  get currentCountry() {
    return (process.env.CURRENT_COUNTRY || "NL").trim().slice(0, 8);
  },
  get publicSiteUrl() {
    return normalizeOrigin(process.env.PUBLIC_SITE_URL) || "";
  },
};
