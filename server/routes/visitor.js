import crypto from "node:crypto";
import { query } from "../db.js";
import {
  formatPassId,
  sanitizeFirstDate,
  sanitizePassFields,
  sanitizeVisits,
  signPassParams,
  verifyPassSignature,
} from "../security.js";

function toIsoDateOnly(val) {
  if (!val) return new Date().toISOString().slice(0, 10);
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

export async function handlePostVisitor(body) {
  const existingNumber = Number(body?.number);
  const incrementVisit = body?.incrementVisit === true;

  if (Number.isInteger(existingNumber) && existingNumber >= 1 && existingNumber <= 10_000_000) {
    const existing = await query("SELECT * FROM visitors WHERE number = $1", [existingNumber]);
    const row = existing.rows?.[0];

    if (row) {
      let updated = row;
      if (incrementVisit) {
        const res = await query(
          "UPDATE visitors SET visits = visits + 1, updated_at = NOW() WHERE number = $1 RETURNING *",
          [row.number]
        );
        updated = res.rows[0];
        await query("UPDATE site_metrics SET pageviews = pageviews + 1 WHERE id = 1");
      } else {
        await query("UPDATE visitors SET updated_at = NOW() WHERE number = $1", [row.number]);
      }

      return {
        status: 200,
        headers: { "Cache-Control": "no-store" },
        data: {
          number: updated.number,
          passId: updated.pass_id,
          name: updated.name,
          role: updated.role,
          ink: updated.ink,
          sky: updated.sky,
          visits: updated.visits,
          kept: Boolean(updated.kept),
          first: toIsoDateOnly(updated.first_visit),
        },
      };
    }
  }

  const tempId = `TMP-${crypto.randomBytes(6).toString("hex")}`;
  const inserted = await query(
    `INSERT INTO visitors (pass_id, name, role, ink, sky, visits, kept, first_visit, updated_at)
     VALUES ($1, '', '', 'blue', 0, 1, FALSE, NOW(), NOW())
     RETURNING number, first_visit`,
    [tempId]
  );

  const createdRow = inserted.rows[0];
  const assignedNumber = Number(createdRow.number);
  const passId = formatPassId(assignedNumber);

  await query("UPDATE visitors SET pass_id = $1 WHERE number = $2", [passId, assignedNumber]);
  await query(
    "UPDATE site_metrics SET visitors = visitors + 1, pageviews = pageviews + 1 WHERE id = 1"
  );

  return {
    status: 200,
    headers: { "Cache-Control": "no-store" },
    data: {
      number: assignedNumber,
      passId,
      name: "",
      role: "",
      ink: "blue",
      sky: 0,
      visits: 1,
      kept: false,
      first: toIsoDateOnly(createdRow.first_visit),
    },
  };
}

export async function handleUpdatePass(body) {
  const number = Number(body?.number);
  if (!Number.isInteger(number) || number < 1 || number > 10_000_000) {
    return { status: 400, data: { error: "Valid visitor pass number is required." } };
  }

  const existing = await query("SELECT * FROM visitors WHERE number = $1", [number]);
  const row = existing.rows?.[0];
  if (!row) {
    return { status: 404, data: { error: "Visitor pass not found." } };
  }

  const clean = sanitizePassFields(body);
  const kept = typeof body?.kept === "boolean" ? body.kept : Boolean(row.kept);

  const updatedRes = await query(
    `UPDATE visitors
     SET name = $1, role = $2, ink = $3, sky = $4, kept = $5, updated_at = NOW()
     WHERE number = $6
     RETURNING *`,
    [clean.name, clean.role, clean.ink, clean.sky, kept, number]
  );
  const updated = updatedRes.rows[0];

  return {
    status: 200,
    headers: { "Cache-Control": "no-store" },
    data: {
      number: updated.number,
      passId: updated.pass_id,
      name: updated.name,
      role: updated.role,
      ink: updated.ink,
      sky: updated.sky,
      visits: updated.visits,
      kept: Boolean(updated.kept),
      first: toIsoDateOnly(updated.first_visit),
    },
  };
}

export async function handlePostRole(body) {
  const { role } = sanitizePassFields({ role: body?.role });
  if (typeof body?.role !== "string" || (body.role !== "" && !role)) {
    return { status: 400, data: { error: "Invalid role value." } };
  }

  const number = Number(body?.number);
  if (Number.isInteger(number) && number >= 1 && number <= 10_000_000) {
    await query("UPDATE visitors SET role = $1, updated_at = NOW() WHERE number = $2", [
      role,
      number,
    ]);
  }

  return { status: 200, headers: { "Cache-Control": "no-store" }, data: { ok: true, role } };
}

export async function handlePostPassLink(body, canonicalBaseUrl) {
  const number = Number(body?.number);
  if (!Number.isInteger(number) || number < 1 || number > 10_000_000) {
    return { status: 400, data: { error: "Valid pass number required." } };
  }

  const clean = sanitizePassFields(body);
  const first = sanitizeFirstDate(body?.first) || new Date().toISOString().slice(0, 10);
  const visits = sanitizeVisits(body?.visits);

  const token = signPassParams({
    number,
    ink: clean.ink,
    sky: clean.sky,
    name: clean.name,
    role: clean.role,
    first,
    visits,
  });

  const params = new URLSearchParams({
    i: clean.ink,
    s: String(clean.sky),
  });
  if (clean.name) params.set("n", clean.name);
  if (clean.role) params.set("r", clean.role);
  params.set("f", first);
  params.set("v", String(visits));
  params.set("k", token);

  return {
    status: 200,
    headers: { "Cache-Control": "no-store" },
    data: {
      url: `${canonicalBaseUrl}/pass/${number}?${params.toString()}`,
    },
  };
}

export async function handleVerifyPass(numberParam, searchParams) {
  const number = Number(numberParam);
  if (!Number.isInteger(number) || number < 1 || number > 10_000_000) {
    return {
      status: 200,
      headers: { "Cache-Control": "no-store" },
      data: { valid: false, error: "Invalid pass number." },
    };
  }

  const rawInk = searchParams.get("i") || "blue";
  const rawSky = Number(searchParams.get("s") || "0");
  const rawName = searchParams.get("n") || "";
  const rawRole = searchParams.get("r") || "";
  const rawFirst = searchParams.get("f") || "";
  const rawVisits = Number(searchParams.get("v") || "1");
  const k = searchParams.get("k") || "";

  const isValid = verifyPassSignature(
    {
      number,
      ink: rawInk,
      sky: rawSky,
      name: rawName,
      role: rawRole,
      first: rawFirst,
      visits: rawVisits,
    },
    k
  );

  if (!isValid) {
    return {
      status: 200,
      headers: { "Cache-Control": "no-store" },
      data: { valid: false, error: "Pass signature verification failed." },
    };
  }

  const clean = sanitizePassFields({
    ink: rawInk,
    sky: rawSky,
    name: rawName,
    role: rawRole,
  });
  const first = sanitizeFirstDate(rawFirst);
  const visits = sanitizeVisits(rawVisits);

  const rowRes = await query("SELECT pass_id FROM visitors WHERE number = $1", [number]);
  const row = rowRes.rows?.[0];

  return {
    status: 200,
    headers: { "Cache-Control": "no-store" },
    data: {
      valid: true,
      pass: {
        number,
        passId: row?.pass_id || formatPassId(number),
        ink: clean.ink,
        sky: clean.sky,
        name: clean.name,
        role: clean.role,
        first,
        visits,
      },
    },
  };
}
