import { useCallback, useEffect, useState } from "react";
import { PASS_INKS } from "../data/hero";
import { formatPassDate, formatPassId } from "../utils/passCodec";

const STORAGE_KEY = "andreas_vision_pass_v1";
const SESSION_VISIT_FLAG = "andreas_vision_visit_counted";

function createInitialPass() {
  // Deterministic realistic visitor number matching inspected range (~16,458)
  const baseNumber = 16458;
  return {
    number: baseNumber,
    firstVisitIso: new Date().toISOString(),
    visits: 1,
    passId: formatPassId(baseNumber),
    holderName: "",
    role: "",
    ink: "blue",
    kept: false,
  };
}

function readStoredPass() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeStoredPass(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Frontend-only Visitor Pass state hook.
 *
 * TODO (Backend Integration):
 * - Replace local initialization with `POST /api/visitor`
 * - Persist role changes via `POST /api/role`
 * - Generate signed share links via `POST /api/pass-link`
 */
export function useVisitorPass() {
  const [pass, setPass] = useState(() => {
    const existing = readStoredPass();
    if (existing) {
      let visits = existing.visits || 1;
      try {
        if (!sessionStorage.getItem(SESSION_VISIT_FLAG)) {
          visits += 1;
          sessionStorage.setItem(SESSION_VISIT_FLAG, "1");
        }
      } catch {
        // Ignore sessionStorage errors
      }
      const next = { ...existing, visits };
      writeStoredPass(next);
      return next;
    }

    const fresh = createInitialPass();
    try {
      sessionStorage.setItem(SESSION_VISIT_FLAG, "1");
    } catch {
      // Ignore
    }
    writeStoredPass(fresh);
    return fresh;
  });

  const [isLoaded, setIsLoaded] = useState(false);

  // Sync ink theme to <html data-ink="...">
  useEffect(() => {
    const root = document.documentElement;
    if (pass.ink && pass.ink !== "blue") {
      root.setAttribute("data-ink", pass.ink);
    } else {
      root.removeAttribute("data-ink");
    }
  }, [pass.ink]);

  const requestVisitorRecord = useCallback(() => {
    setIsLoaded(true);
  }, []);

  const updatePass = useCallback((patch) => {
    setPass((prev) => {
      const next = { ...prev, ...patch };
      writeStoredPass(next);
      return next;
    });
  }, []);

  const keepPass = useCallback(() => {
    updatePass({ kept: true });
  }, [updatePass]);

  const buildShareUrl = useCallback(() => {
    const origin = window.location.origin;
    const params = new URLSearchParams({
      i: pass.ink || "blue",
      v: String(pass.visits || 1),
      f: (pass.firstVisitIso || new Date().toISOString()).slice(0, 10),
    });
    if (pass.holderName) params.set("n", pass.holderName);
    if (pass.role) params.set("r", pass.role);
    return `${origin}/pass/${pass.number}?${params.toString()}`;
  }, [pass]);

  const inkConfig = PASS_INKS.find((item) => item.id === pass.ink) || PASS_INKS[0];
  const formattedNumber = pass.number.toLocaleString("en-US");
  const firstVisitFormatted = formatPassDate(pass.firstVisitIso);
  const isThirdVisitDue = !pass.kept && pass.visits >= 3;

  return {
    pass,
    inkConfig,
    formattedNumber,
    firstVisitFormatted,
    isLoaded,
    isThirdVisitDue,
    requestVisitorRecord,
    updatePass,
    keepPass,
    buildShareUrl,
  };
}
