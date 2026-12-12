import { config } from "../config.js";
import { query } from "../db.js";
import { isValidContentPath } from "../security.js";

function normalizePathKey(raw) {
  if (typeof raw !== "string") return null;
  let cleaned = raw.trim().slice(0, 120);
  if (!cleaned) return null;
  if (!cleaned.startsWith("/")) cleaned = `/${cleaned}`;
  return cleaned;
}

export async function handleGetStats(searchParams) {
  const pathParam = searchParams.get("path");
  if (!pathParam) {
    const res = await query("SELECT visitors, pageviews FROM site_metrics WHERE id = 1");
    const metrics = res.rows?.[0];
    return {
      status: 200,
      headers: { "Cache-Control": "public, max-age=60" },
      data: {
        visitors: metrics?.visitors ?? 17012,
        pageviews: metrics?.pageviews ?? 41161,
      },
    };
  }

  const cleanPath = normalizePathKey(pathParam);
  if (!isValidContentPath(cleanPath)) {
    return { status: 400, data: { error: "Invalid path." } };
  }

  const res = await query("SELECT path, views, hearts FROM path_stats WHERE path = $1", [
    cleanPath,
  ]);
  const row = res.rows?.[0];

  return {
    status: 200,
    headers: { "Cache-Control": "no-store" },
    data: {
      path: cleanPath,
      views: row?.views ?? 0,
      hearts: row?.hearts ?? 0,
    },
  };
}

export async function handlePostViews(body) {
  const rawPath =
    typeof body?.path === "string"
      ? body.path
      : typeof body?.slug === "string"
        ? `/notes/${body.slug}`
        : null;

  const cleanPath = normalizePathKey(rawPath);
  if (!isValidContentPath(cleanPath)) {
    return { status: 400, data: { error: "Valid path or slug is required." } };
  }

  const res = await query(
    `INSERT INTO path_stats (path, views, hearts)
     VALUES ($1, 1, 0)
     ON CONFLICT (path) DO UPDATE SET views = path_stats.views + 1
     RETURNING path, views, hearts`,
    [cleanPath]
  );
  await query("UPDATE site_metrics SET pageviews = pageviews + 1 WHERE id = 1");

  const row = res.rows[0];
  return {
    status: 200,
    headers: { "Cache-Control": "no-store" },
    data: {
      path: row.path,
      slug: row.path.split("/").pop(),
      views: row.views,
      hearts: row.hearts,
    },
  };
}

export async function handleGetHearts(searchParams) {
  const key = normalizePathKey(searchParams.get("key"));
  if (!isValidContentPath(key)) {
    return { status: 400, data: { error: "Valid key parameter is required." } };
  }

  const res = await query("SELECT hearts FROM path_stats WHERE path = $1", [key]);
  const row = res.rows?.[0];

  return {
    status: 200,
    headers: { "Cache-Control": "no-store" },
    data: { key: key.slice(1), hearts: row?.hearts ?? 0 },
  };
}

export async function handlePostHearts(body) {
  const key = normalizePathKey(body?.key);
  if (!isValidContentPath(key) || typeof body?.on !== "boolean") {
    return { status: 400, data: { error: "Valid key and boolean 'on' state are required." } };
  }
  const delta = body.on ? 1 : -1;

  const res = await query(
    `INSERT INTO path_stats (path, views, hearts)
     VALUES ($1, 0, GREATEST(0, $2))
     ON CONFLICT (path) DO UPDATE
     SET hearts = GREATEST(0, path_stats.hearts + $2)
     RETURNING hearts`,
    [key, delta]
  );

  return {
    status: 200,
    headers: { "Cache-Control": "no-store" },
    data: {
      key: key.slice(1),
      hearts: res.rows[0]?.hearts ?? 0,
    },
  };
}

export async function handleGetWhere() {
  return {
    status: 200,
    headers: { "Cache-Control": "public, max-age=300" },
    data: {
      city: config.currentCity,
      country: config.currentCountry,
      at: new Date().toISOString(),
    },
  };
}
