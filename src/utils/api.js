const API_BASE = import.meta.env.VITE_API_BASE || "";

async function apiJson(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(errText || `HTTP ${res.status}`);
  }
  return res.json();
}

export function registerVisitor(body = {}) {
  return apiJson("/api/visitor", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateVisitorPass(body) {
  return apiJson("/api/pass/update", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateVisitorRole(role, was, number) {
  return apiJson("/api/role", {
    method: "POST",
    body: JSON.stringify({ role, was, number }),
  });
}

export function createPassShareLink(payload) {
  return apiJson("/api/pass-link", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function verifySharedPass(number, searchParams) {
  const qs = searchParams.toString();
  return apiJson(`/api/pass/${encodeURIComponent(number)}${qs ? `?${qs}` : ""}`);
}

export function fetchSiteStats() {
  return apiJson("/api/stats");
}

export function fetchPathStats(path) {
  return apiJson(`/api/stats?path=${encodeURIComponent(path)}&hearts=1`);
}

export function recordPageView(path) {
  return apiJson("/api/views", {
    method: "POST",
    body: JSON.stringify({ path }),
  });
}

export function recordNoteView(slug) {
  return apiJson("/api/views", {
    method: "POST",
    body: JSON.stringify({ slug }),
  });
}

export function toggleHeart(key, on) {
  return apiJson("/api/hearts", {
    method: "POST",
    body: JSON.stringify({ key, on }),
  });
}

export function fetchWhere() {
  return apiJson("/api/where");
}

export async function streamAsk(question, history = [], onChunk, signal) {
  const res = await fetch(`${API_BASE}/api/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, history }),
    signal,
  });

  if (!res.ok) {
    throw new Error(`Ask failed with HTTP ${res.status}`);
  }

  if (!res.body) {
    const full = await res.text();
    onChunk(full);
    return full;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let accumulated = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    accumulated += chunk;
    onChunk(accumulated);
  }
  const tail = decoder.decode();
  if (tail) {
    accumulated += tail;
    onChunk(accumulated);
  }
  return accumulated;
}
