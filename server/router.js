import {
  config,
  getAllowedOrigins,
  getPassSecret,
} from "./config.js";
import {
  DatabaseNotConfiguredError,
  ensureSchema,
  isDatabaseConfigured,
} from "./db.js";
import { createAskStreamResponse } from "./routes/ask.js";
import {
  handleGetHearts,
  handleGetStats,
  handleGetWhere,
  handlePostHearts,
  handlePostViews,
} from "./routes/stats.js";
import {
  handlePostPassLink,
  handlePostRole,
  handlePostVisitor,
  handleUpdatePass,
  handleVerifyPass,
} from "./routes/visitor.js";
import {
  SecretNotConfiguredError,
  checkRateLimit,
} from "./security.js";

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function buildCorsHeaders(request) {
  const origin = request.headers.get("origin");
  if (!origin) return { headers: {}, originAllowed: true };

  const allowedOrigins = getAllowedOrigins();
  const requestOrigin = (() => {
    try {
      return new URL(request.url).origin;
    } catch {
      return "";
    }
  })();

  const isSameOrigin = Boolean(requestOrigin && origin === requestOrigin);
  if (!isSameOrigin && !allowedOrigins.has(origin)) {
    return { headers: {}, originAllowed: false };
  }

  return {
    originAllowed: true,
    headers: {
      "Access-Control-Allow-Origin": origin,
      Vary: "Origin",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  };
}

function getClientIp(request) {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

function resolveCanonicalOrigin(request) {
  if (config.publicSiteUrl) return config.publicSiteUrl;

  const origin = request.headers.get("origin");
  if (origin) {
    const allowed = getAllowedOrigins();
    if (allowed.has(origin)) return origin;
  }

  const allowed = getAllowedOrigins();
  try {
    const reqUrl = new URL(request.url);
    if (allowed.has(reqUrl.origin) || process.env.VERCEL === "1") {
      return reqUrl.origin;
    }
  } catch {
    // Ignore
  }

  return "http://localhost:5173";
}

function jsonResponse(status, data, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

async function readJsonBody(request, maxBytes = 16 * 1024) {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declared = Number(contentLengthHeader);
    if (Number.isFinite(declared) && declared > maxBytes) {
      const err = new Error("BODY_TOO_LARGE");
      err.statusCode = 413;
      throw err;
    }
  }

  const buf = await request.arrayBuffer();
  if (buf.byteLength > maxBytes) {
    const err = new Error("BODY_TOO_LARGE");
    err.statusCode = 413;
    throw err;
  }
  if (buf.byteLength === 0) return {};

  const text = new TextDecoder().decode(buf);
  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      const err = new Error("INVALID_JSON");
      err.statusCode = 400;
      throw err;
    }
    return parsed;
  } catch (e) {
    if (e.statusCode === 400) throw e;
    const err = new Error("INVALID_JSON");
    err.statusCode = 400;
    throw err;
  }
}

export async function handleApiRequest(request) {
  const { headers: corsHeaders, originAllowed } = buildCorsHeaders(request);
  const baseHeaders = { ...SECURITY_HEADERS, ...corsHeaders };

  if (!originAllowed) {
    return jsonResponse(403, { error: "Cross-origin request blocked by CORS policy." }, baseHeaders);
  }

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: baseHeaders });
  }

  const reqUrl = new URL(request.url, "http://localhost");
  const { pathname, searchParams } = reqUrl;

  if (request.method === "GET" && pathname === "/api/health") {
    const dbReady = isDatabaseConfigured();
    const secretReady = Boolean(getPassSecret());
    return jsonResponse(
      dbReady && secretReady ? 200 : 503,
      {
        ok: dbReady && secretReady,
        database: dbReady ? "configured" : "missing",
        signing: secretReady ? "configured" : "missing",
      },
      { "Cache-Control": "no-store", ...baseHeaders }
    );
  }

  if (request.method === "GET" && pathname === "/api/where") {
    const result = await handleGetWhere();
    return jsonResponse(result.status, result.data, { ...baseHeaders, ...result.headers });
  }

  try {
    await ensureSchema();

    const clientIp = getClientIp(request);
    const isWriteStrictRoute =
      request.method === "POST" &&
      (pathname === "/api/ask" || pathname === "/api/visitor" || pathname === "/api/pass-link");

    const rl = isWriteStrictRoute
      ? await checkRateLimit(clientIp, `strict:${pathname}`, 30, 60_000)
      : await checkRateLimit(clientIp, "api", 120, 60_000);

    if (!rl.allowed) {
      return jsonResponse(
        429,
        { error: "Too many requests. Please slow down." },
        { "Retry-After": String(rl.retryAfterSec), "Cache-Control": "no-store", ...baseHeaders }
      );
    }

    if (request.method === "GET" && pathname === "/api/stats") {
      const result = await handleGetStats(searchParams);
      return jsonResponse(result.status, result.data, { ...baseHeaders, ...result.headers });
    }

    if (request.method === "GET" && pathname === "/api/hearts") {
      const result = await handleGetHearts(searchParams);
      return jsonResponse(result.status, result.data, { ...baseHeaders, ...result.headers });
    }

    if (request.method === "GET" && pathname.startsWith("/api/pass/")) {
      const numberParam = pathname.replace("/api/pass/", "").split("/")[0];
      const result = await handleVerifyPass(numberParam, searchParams);
      return jsonResponse(result.status, result.data, { ...baseHeaders, ...result.headers });
    }

    if (request.method === "POST") {
      const maxBytes = pathname === "/api/ask" ? 8 * 1024 : 16 * 1024;
      const body = await readJsonBody(request, maxBytes);

      if (pathname === "/api/visitor") {
        const result = await handlePostVisitor(body);
        return jsonResponse(result.status, result.data, { ...baseHeaders, ...result.headers });
      }

      if (pathname === "/api/pass/update") {
        const result = await handleUpdatePass(body);
        return jsonResponse(result.status, result.data, { ...baseHeaders, ...result.headers });
      }

      if (pathname === "/api/role") {
        const result = await handlePostRole(body);
        return jsonResponse(result.status, result.data, { ...baseHeaders, ...result.headers });
      }

      if (pathname === "/api/pass-link") {
        const originBase = resolveCanonicalOrigin(request);
        const result = await handlePostPassLink(body, originBase);
        return jsonResponse(result.status, result.data, { ...baseHeaders, ...result.headers });
      }

      if (pathname === "/api/views") {
        const result = await handlePostViews(body);
        return jsonResponse(result.status, result.data, { ...baseHeaders, ...result.headers });
      }

      if (pathname === "/api/hearts") {
        const result = await handlePostHearts(body);
        return jsonResponse(result.status, result.data, { ...baseHeaders, ...result.headers });
      }

      if (pathname === "/api/ask") {
        return createAskStreamResponse(body, request.signal, baseHeaders);
      }
    }

    return jsonResponse(404, { error: "API route not found." }, baseHeaders);
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof SecretNotConfiguredError) {
      return jsonResponse(503, { error: "Server configuration incomplete." }, baseHeaders);
    }
    if (err?.message === "INVALID_JSON") {
      return jsonResponse(400, { error: "Invalid JSON payload." }, baseHeaders);
    }
    if (err?.message === "BODY_TOO_LARGE") {
      return jsonResponse(413, { error: "Payload too large." }, baseHeaders);
    }
    console.error(`[api error] ${request.method} ${pathname}: ${err?.name || "Error"}`);
    return jsonResponse(500, { error: "Internal server error." }, baseHeaders);
  }
}
