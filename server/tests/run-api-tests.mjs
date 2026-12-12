import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

process.env.NODE_ENV = "test";
process.env.PASS_HMAC_SECRET = "test-secret-0123456789abcdef0123456789abcdef";
process.env.ALLOWED_ORIGINS = "https://andreas-clone.vercel.app,http://localhost:5173";
process.env.PUBLIC_SITE_URL = "https://andreas-clone.vercel.app";
process.env.CURRENT_CITY = "The Hague";
process.env.CURRENT_COUNTRY = "NL";

const { GET: vercelGet, POST: vercelPost, OPTIONS: vercelOptions } = await import(
  "../../api/index.js"
);
const { POST: vercelAskPost } = await import("../../api/ask.js");
const {
  resetSchemaStateForTests,
  runMigrations,
  setTestDbExecutor,
} = await import("../db.js");
const { resetMemoryRateLimitsForTests } = await import("../security.js");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "andreas-pg-test-"));

async function callIndex(method, urlPath, body, headers = {}) {
  const req = new Request(`https://andreas-clone.vercel.app${urlPath}`, {
    method,
    headers: {
      "x-real-ip": headers["x-real-ip"] || "203.0.113.10",
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body !== undefined ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });
  if (method === "GET") return vercelGet(req);
  if (method === "POST") return vercelPost(req);
  if (method === "OPTIONS") return vercelOptions(req);
  throw new Error(`Unsupported method ${method}`);
}

async function runTests() {
  // Invocation 1: Fresh persisted PostgreSQL instance
  let pg = new PGlite(tempDir);
  setTestDbExecutor((sql, params) => pg.query(sql, params));
  resetSchemaStateForTests();
  resetMemoryRateLimitsForTests();

  // 1. Schema migration + idempotency
  await runMigrations();
  await runMigrations();

  // 2. Health endpoint
  const healthRes = await callIndex("GET", "/api/health");
  assert.equal(healthRes.status, 200);
  const healthData = await healthRes.json();
  assert.equal(healthData.ok, true);
  assert.equal(healthData.database, "configured");
  assert.equal(healthData.signing, "configured");
  assert.equal(healthRes.headers.get("x-content-type-options"), "nosniff");
  assert.equal(healthRes.headers.get("x-frame-options"), "DENY");

  // 3. CORS preflight allowed & blocked origins
  const okCors = await callIndex("OPTIONS", "/api/stats", undefined, {
    origin: "https://andreas-clone.vercel.app",
  });
  assert.equal(okCors.status, 204);
  assert.equal(
    okCors.headers.get("access-control-allow-origin"),
    "https://andreas-clone.vercel.app"
  );

  const badCors = await callIndex("GET", "/api/stats", undefined, {
    origin: "https://evil-attacker.example",
  });
  assert.equal(badCors.status, 403);

  // 4. Stats & /api/where
  const whereRes = await callIndex("GET", "/api/where");
  assert.equal(whereRes.status, 200);
  const whereData = await whereRes.json();
  assert.equal(whereData.city, "The Hague");
  assert.equal(whereData.country, "NL");

  const statsRes = await callIndex("GET", "/api/stats");
  assert.equal(statsRes.status, 200);
  const statsData = await statsRes.json();
  assert.equal(statsData.visitors, 17012);
  assert.equal(statsData.pageviews, 41161);

  // 5. Visitor creation, returning visit, update, role
  const createRes = await callIndex("POST", "/api/visitor", {});
  assert.equal(createRes.status, 200);
  const created = await createRes.json();
  assert.equal(created.number, 17013);
  assert.match(created.passId, /^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
  assert.equal(created.visits, 1);

  const returnRes = await callIndex("POST", "/api/visitor", {
    number: created.number,
    incrementVisit: true,
  });
  assert.equal(returnRes.status, 200);
  const returned = await returnRes.json();
  assert.equal(returned.visits, 2);

  const updateRes = await callIndex("POST", "/api/pass/update", {
    number: created.number,
    name: "Alice\u0007 Mentor",
    role: "engineer",
    ink: "orange",
    sky: 3,
    kept: true,
  });
  assert.equal(updateRes.status, 200);
  const updated = await updateRes.json();
  assert.equal(updated.name, "Alice Mentor");
  assert.equal(updated.role, "engineer");
  assert.equal(updated.ink, "orange");
  assert.equal(updated.kept, true);

  const roleRes = await callIndex("POST", "/api/role", {
    number: created.number,
    role: "founder",
    was: "engineer",
  });
  assert.equal(roleRes.status, 200);
  assert.equal((await roleRes.json()).role, "founder");

  // 6. Signed pass link & timing-safe verification
  const linkRes = await callIndex("POST", "/api/pass-link", {
    number: created.number,
    ink: "orange",
    sky: 3,
    name: "Alice Mentor",
    role: "founder",
    first: updated.first,
    visits: 2,
  });
  assert.equal(linkRes.status, 200);
  const { url: shareUrl } = await linkRes.json();
  assert.ok(shareUrl.startsWith("https://andreas-clone.vercel.app/pass/17013?"));

  const shareParsed = new URL(shareUrl);
  const verifyOk = await callIndex("GET", `/api/pass/17013${shareParsed.search}`);
  assert.equal(verifyOk.status, 200);
  const verifyOkData = await verifyOk.json();
  assert.equal(verifyOkData.valid, true);
  assert.equal(verifyOkData.pass.name, "Alice Mentor");
  assert.equal(verifyOkData.pass.passId, created.passId);

  // Tampered query param & tampered signature checks
  const tamperedParamUrl = new URL(shareUrl);
  tamperedParamUrl.searchParams.set("n", "Mallory");
  const verifyTamperParam = await callIndex(
    "GET",
    `/api/pass/17013${tamperedParamUrl.search}`
  );
  assert.equal((await verifyTamperParam.json()).valid, false);

  const tamperedTokenUrl = new URL(shareUrl);
  tamperedTokenUrl.searchParams.set("k", "invalid");
  const verifyTamperToken = await callIndex(
    "GET",
    `/api/pass/17013${tamperedTokenUrl.search}`
  );
  assert.equal((await verifyTamperToken.json()).valid, false);

  // 7. Views, hearts, and path validation
  const badPathView = await callIndex("POST", "/api/views", { path: "/admin/hack" });
  assert.equal(badPathView.status, 400);

  const viewRes = await callIndex("POST", "/api/views", { path: "/work/cal-discover" });
  assert.equal(viewRes.status, 200);
  const viewData = await viewRes.json();
  assert.equal(viewData.views, 225);

  const heartOnRes = await callIndex("POST", "/api/hearts", {
    key: "notes/know-what-to-ask",
    on: true,
  });
  assert.equal(heartOnRes.status, 200);
  assert.equal((await heartOnRes.json()).hearts, 3);

  const heartGetRes = await callIndex("GET", "/api/hearts?key=notes/know-what-to-ask");
  assert.equal(heartGetRes.status, 200);
  assert.equal((await heartGetRes.json()).hearts, 3);

  const heartOffRes = await callIndex("POST", "/api/hearts", {
    key: "notes/know-what-to-ask",
    on: false,
  });
  assert.equal((await heartOffRes.json()).hearts, 2);

  // 8. Input size limits & invalid JSON
  const badJsonRes = await callIndex("POST", "/api/visitor", "{not-json");
  assert.equal(badJsonRes.status, 400);

  const hugeRes = await callIndex("POST", "/api/pass/update", {
    number: 17013,
    name: "x".repeat(20_000),
  });
  assert.equal(hugeRes.status, 413);

  // 9. Streaming /api/ask Vercel handler
  const badAsk = await vercelAskPost(
    new Request("https://andreas-clone.vercel.app/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.10" },
      body: JSON.stringify({ question: "" }),
    })
  );
  assert.equal(badAsk.status, 400);

  const askRes = await vercelAskPost(
    new Request("https://andreas-clone.vercel.app/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.10" },
      body: JSON.stringify({ question: "Tell me about Cal.com Discover and Takes" }),
    })
  );
  assert.equal(askRes.status, 200);
  assert.match(askRes.headers.get("content-type"), /text\/plain/);
  assert.equal(askRes.headers.get("transfer-encoding"), null);

  const reader = askRes.body.getReader();
  const decoder = new TextDecoder();
  let chunkCount = 0;
  let fullStream = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunkCount += 1;
    fullStream += decoder.decode(value, { stream: true });
  }
  fullStream += decoder.decode();
  assert.ok(chunkCount >= 2, `Expected streamed chunks, got ${chunkCount}`);
  assert.ok(fullStream.includes("Cal.com") || fullStream.includes("Takes"));

  // Allow fire-and-forget ask_logs write to finish before closing PGlite
  await new Promise((r) => setTimeout(r, 80));

  // Invocation 2: Simulate cold serverless invocation (new DB handle, reset schema promise & memory buckets)
  await pg.close();
  pg = new PGlite(tempDir);
  setTestDbExecutor((sql, params) => pg.query(sql, params));
  resetSchemaStateForTests();
  resetMemoryRateLimitsForTests();

  const persistedVisitor = await callIndex("POST", "/api/visitor", { number: 17013 });
  assert.equal(persistedVisitor.status, 200);
  const pData = await persistedVisitor.json();
  assert.equal(pData.name, "Alice Mentor");
  assert.equal(pData.role, "founder");
  assert.equal(pData.ink, "orange");
  assert.equal(pData.visits, 2);
  assert.equal(pData.kept, true);

  const persistedVerify = await callIndex("GET", `/api/pass/17013${shareParsed.search}`);
  assert.equal((await persistedVerify.json()).valid, true);

  const persistedStats = await callIndex("GET", "/api/stats?path=/work/cal-discover&hearts=1");
  const pStats = await persistedStats.json();
  assert.equal(pStats.views, 225);

  const askCountRes = await pg.query("SELECT COUNT(*)::INTEGER AS cnt FROM ask_logs");
  assert.ok(askCountRes.rows[0].cnt >= 1);

  // 10. Distributed rate limit check across cold invocation
  let got429 = false;
  for (let i = 0; i < 35; i += 1) {
    const r = await vercelAskPost(
      new Request("https://andreas-clone.vercel.app/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-real-ip": "198.51.100.77" },
        body: JSON.stringify({ question: `Rate test ${i}` }),
      })
    );
    await r.text();
    if (r.status === 429) {
      got429 = true;
      assert.ok(Number(r.headers.get("retry-after")) >= 1);
      break;
    }
  }
  assert.equal(got429, true, "Expected distributed 429 rate limit on /api/ask");

  // 11. Secret missing production safety check
  const prevSecret = process.env.PASS_HMAC_SECRET;
  delete process.env.PASS_HMAC_SECRET;
  const unconfiguredHealth = await callIndex("GET", "/api/health");
  assert.equal(unconfiguredHealth.status, 503);
  const unconfiguredSign = await callIndex("POST", "/api/pass-link", { number: 17013 });
  assert.equal(unconfiguredSign.status, 503);
  process.env.PASS_HMAC_SECRET = prevSecret;

  await pg.close();
  console.log("ALL_VERCEL_POSTGRES_TESTS_PASSED", {
    visitorNumber: created.number,
    streamChunks: chunkCount,
    streamLength: fullStream.length,
    persistedVisits: pData.visits,
  });
}

try {
  await runTests();
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
