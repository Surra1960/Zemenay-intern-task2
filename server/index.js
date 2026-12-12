import http from "node:http";
import { Readable } from "node:stream";
import { config } from "./config.js";
import { handleApiRequest } from "./router.js";

function toWebHeaders(nodeHeaders, socketRemoteAddress) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(nodeHeaders)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) headers.append(key, item);
    } else {
      headers.set(key, value);
    }
  }
  if (!headers.has("x-real-ip") && socketRemoteAddress) {
    headers.set("x-real-ip", socketRemoteAddress);
  }
  return headers;
}

const server = http.createServer(async (req, res) => {
  const controller = new AbortController();
  req.on("close", () => {
    if (!req.complete) controller.abort();
  });

  try {
    const host = req.headers.host || `${config.host}:${config.port}`;
    const fullUrl = new URL(req.url || "/", `http://${host}`);
    const hasBody = req.method !== "GET" && req.method !== "HEAD";

    const webRequest = new Request(fullUrl, {
      method: req.method,
      headers: toWebHeaders(req.headers, req.socket?.remoteAddress),
      body: hasBody ? Readable.toWeb(req) : undefined,
      duplex: hasBody ? "half" : undefined,
      signal: controller.signal,
    });

    const webResponse = await handleApiRequest(webRequest);

    const outHeaders = {};
    webResponse.headers.forEach((value, key) => {
      outHeaders[key] = value;
    });
    res.writeHead(webResponse.status, outHeaders);

    if (!webResponse.body) {
      res.end();
      return;
    }

    const reader = webResponse.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!res.destroyed) {
        res.write(value);
      }
    }
    res.end();
  } catch {
    if (!res.headersSent) {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "Internal server error." }));
    } else {
      res.end();
    }
  }
});

server.listen(config.port, config.host, () => {
  console.log(`API server listening on http://${config.host}:${config.port}`);
});

function shutdown() {
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
