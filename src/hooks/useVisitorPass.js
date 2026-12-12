import { useCallback, useEffect, useRef, useState } from "react";
import { PASS_INKS } from "../data/hero";
import {
  createPassShareLink,
  registerVisitor,
  updateVisitorPass,
  updateVisitorRole,
} from "../utils/api";
import { formatPassDate, formatPassId } from "../utils/passCodec";

const PASS_KEY = "pass:pass";
const VISITS_KEY = "pass:visits";
const COUNTED_KEY = "pass:counted";
const ROLE_TOLD_KEY = "pass:role-told";
const ASKING_KEY = "pass:asking";

function createFallbackPass() {
  const num = 17013;
  return {
    number: num,
    first: new Date().toISOString().slice(0, 10),
    visits: 1,
    passId: formatPassId(num),
    holderName: "",
    role: "",
    ink: "blue",
    sky: 0,
    kept: false,
  };
}

function readStoredPass() {
  try {
    const raw = localStorage.getItem(PASS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Number.isInteger(Number(parsed.number))) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredPass(data) {
  try {
    localStorage.setItem(PASS_KEY, JSON.stringify(data));
    localStorage.setItem(VISITS_KEY, String(data.visits || 1));
  } catch {
    // Ignore storage quota errors
  }
}

function readPreviousRole() {
  try {
    return localStorage.getItem(ROLE_TOLD_KEY) || null;
  } catch {
    return null;
  }
}

function initializePassState() {
  const existing = readStoredPass();
  if (!existing) {
    return { initialPass: createFallbackPass(), shouldSyncVisit: false, hasStored: false };
  }

  let shouldSyncVisit = false;
  try {
    if (!sessionStorage.getItem(COUNTED_KEY)) {
      shouldSyncVisit = true;
      sessionStorage.setItem(COUNTED_KEY, "1");
    }
  } catch {
    shouldSyncVisit = false;
  }

  if (shouldSyncVisit) {
    const incremented = { ...existing, visits: (existing.visits || 1) + 1 };
    writeStoredPass(incremented);
    return { initialPass: incremented, shouldSyncVisit: true, hasStored: true };
  }

  return { initialPass: existing, shouldSyncVisit: false, hasStored: true };
}

export function useVisitorPass() {
  const [initState] = useState(() => initializePassState());
  const [pass, setPass] = useState(initState.initialPass);
  const [isLoaded, setIsLoaded] = useState(initState.hasStored);

  const passRef = useRef(initState.initialPass);
  const serverSyncedRef = useRef(initState.hasStored);
  const syncPromiseRef = useRef(null);
  const updateTimerRef = useRef(null);

  useEffect(() => {
    passRef.current = pass;
  }, [pass]);

  useEffect(() => {
    const root = document.documentElement;
    if (pass.ink && pass.ink !== "blue") {
      root.setAttribute("data-ink", pass.ink);
    } else {
      root.removeAttribute("data-ink");
    }
  }, [pass.ink]);

  // Sync returning visit count with POST /api/visitor
  useEffect(() => {
    if (!initState.shouldSyncVisit) return undefined;
    let active = true;
    const targetNumber = initState.initialPass.number;

    registerVisitor({ number: targetNumber, incrementVisit: true })
      .then((res) => {
        if (!active || !res?.number) return;
        serverSyncedRef.current = true;
        setPass((prev) => {
          const merged = {
            ...prev,
            number: res.number,
            passId: res.passId || prev.passId,
            visits: res.visits || prev.visits,
            first: res.first || prev.first,
          };
          passRef.current = merged;
          writeStoredPass(merged);
          return merged;
        });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [initState.shouldSyncVisit, initState.initialPass.number]);

  const ensureServerVisitor = useCallback(async () => {
    if (serverSyncedRef.current) return passRef.current;
    if (syncPromiseRef.current) return syncPromiseRef.current;

    const existing = readStoredPass();
    if (existing) {
      serverSyncedRef.current = true;
      return existing;
    }

    const promise = registerVisitor({})
      .then((res) => {
        if (!res || !Number.isInteger(res.number)) return passRef.current;
        const current = passRef.current;
        const fresh = {
          number: res.number,
          first: res.first || current.first || new Date().toISOString().slice(0, 10),
          visits: res.visits || current.visits || 1,
          passId: res.passId || formatPassId(res.number),
          holderName: current.holderName || res.name || "",
          role: current.role || res.role || "",
          ink: current.ink || res.ink || "blue",
          sky: current.sky || res.sky || 0,
          kept: Boolean(current.kept || res.kept),
        };
        serverSyncedRef.current = true;
        passRef.current = fresh;
        writeStoredPass(fresh);
        setPass(fresh);
        setIsLoaded(true);

        if (fresh.holderName || fresh.role || fresh.ink !== "blue" || fresh.kept) {
          awaitSyncPass(fresh);
        }
        return fresh;
      })
      .catch(() => {
        setIsLoaded(true);
        return passRef.current;
      })
      .finally(() => {
        syncPromiseRef.current = null;
      });

    syncPromiseRef.current = promise;
    return promise;
  }, []);

  function awaitSyncPass(snapshot) {
    return updateVisitorPass({
      number: snapshot.number,
      name: snapshot.holderName,
      role: snapshot.role,
      ink: snapshot.ink,
      sky: snapshot.sky,
      kept: snapshot.kept,
    }).catch(() => {});
  }

  const requestVisitorRecord = useCallback(() => {
    if (serverSyncedRef.current || syncPromiseRef.current) return;
    try {
      const lastAsk = Number(localStorage.getItem(ASKING_KEY) || "0");
      if (Date.now() - lastAsk < 8000) return;
      localStorage.setItem(ASKING_KEY, String(Date.now()));
    } catch {
      // Ignore
    }
    ensureServerVisitor();
  }, [ensureServerVisitor]);

  const flushPassUpdate = useCallback(async () => {
    if (updateTimerRef.current) {
      window.clearTimeout(updateTimerRef.current);
      updateTimerRef.current = null;
    }
    const activePass = await ensureServerVisitor();
    await awaitSyncPass(activePass);
    return activePass;
  }, [ensureServerVisitor]);

  useEffect(() => {
    return () => {
      if (updateTimerRef.current) {
        window.clearTimeout(updateTimerRef.current);
      }
    };
  }, []);

  const updatePass = useCallback(
    (patch, { immediate = false } = {}) => {
      const prev = passRef.current;
      const next = { ...prev, ...patch };
      passRef.current = next;
      writeStoredPass(next);
      setPass(next);

      if ("role" in patch && patch.role !== prev.role) {
        const prevRole = readPreviousRole();
        ensureServerVisitor().then((synced) => {
          updateVisitorRole(patch.role || "", prevRole, synced.number)
            .then(() => {
              try {
                localStorage.setItem(ROLE_TOLD_KEY, patch.role || "");
              } catch {
                // Ignore
              }
            })
            .catch(() => {});
        });
      }

      if (updateTimerRef.current) {
        window.clearTimeout(updateTimerRef.current);
      }

      if (immediate) {
        ensureServerVisitor().then((synced) => {
          const latest = { ...passRef.current, number: synced.number, passId: synced.passId };
          awaitSyncPass(latest);
        });
      } else {
        updateTimerRef.current = window.setTimeout(() => {
          updateTimerRef.current = null;
          ensureServerVisitor().then((synced) => {
            const latest = { ...passRef.current, number: synced.number, passId: synced.passId };
            awaitSyncPass(latest);
          });
        }, 350);
      }
    },
    [ensureServerVisitor]
  );

  const keepPass = useCallback(() => {
    updatePass({ kept: true }, { immediate: true });
  }, [updatePass]);

  const buildShareUrl = useCallback(async () => {
    const activePass = await flushPassUpdate();
    const res = await createPassShareLink({
      number: activePass.number,
      ink: activePass.ink || "blue",
      sky: activePass.sky || 0,
      name: activePass.holderName || "",
      role: activePass.role || "",
      first: (activePass.first || new Date().toISOString()).slice(0, 10),
      visits: activePass.visits || 1,
    });
    if (!res?.url) {
      throw new Error("Signed link could not be generated.");
    }
    return res.url;
  }, [flushPassUpdate]);

  const inkConfig =
    PASS_INKS.find((item) => item.id === pass.ink) || PASS_INKS[0];
  const formattedNumber = Number(pass.number).toLocaleString("en-US");
  const firstVisitFormatted = formatPassDate(pass.first);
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
