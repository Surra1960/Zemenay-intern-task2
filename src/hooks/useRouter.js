import { useCallback, useEffect, useState } from "react";
import { TASTE_NOTES } from "../data/notes";
import { CASE_STUDIES } from "../data/work";

function getPageTitle(pathname) {
  if (pathname.startsWith("/pass/")) {
    const num = pathname.replace("/pass/", "").split("/")[0];
    return num && Number.isFinite(Number(num))
      ? `Visitor pass No. ${Number(num).toLocaleString("en-US")}`
      : "Visitor pass";
  }
  if (pathname === "/play") return "Play, experiments by Andreas Kruszakin";
  if (pathname === "/about") return "About Andreas Kruszakin";
  if (pathname === "/notes") return "Taste Notes by Andreas Kruszakin";
  if (pathname.startsWith("/notes/")) {
    const slug = pathname.replace("/notes/", "");
    const note = TASTE_NOTES.find((n) => n.slug === slug);
    return note ? `${note.title} — Andreas Kruszakin` : "Note — Andreas Kruszakin";
  }
  if (pathname.startsWith("/work/")) {
    const slug = pathname.replace("/work/", "");
    const study = CASE_STUDIES.find((s) => s.slug === slug);
    return study ? `${study.subtitle} — Andreas Kruszakin` : "Case study — Andreas Kruszakin";
  }
  return "Andreas Kruszakin, growth-focused design engineer in Europe";
}

export function useRouter() {
  const [location, setLocation] = useState(() => ({
    pathname: window.location.pathname || "/",
    search: window.location.search || "",
  }));

  useEffect(() => {
    document.title = getPageTitle(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    const onPopState = () => {
      setLocation({
        pathname: window.location.pathname || "/",
        search: window.location.search || "",
      });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((rawHref) => {
    const url = new URL(rawHref, window.location.origin);
    const nextPath = url.pathname || "/";
    const nextSearch = url.search || "";
    const hash = url.hash || "";

    if (
      nextPath !== window.location.pathname ||
      nextSearch !== window.location.search ||
      hash !== window.location.hash
    ) {
      window.history.pushState({}, "", nextPath + nextSearch + hash);
    }

    setLocation({ pathname: nextPath, search: nextSearch });

    window.requestAnimationFrame(() => {
      const stage = document.querySelector('[data-stage="true"]');
      if (hash && hash !== "#") {
        const target = document.getElementById(hash.slice(1));
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
          return;
        }
      }
      stage?.scrollTo({ top: 0, behavior: "auto" });
    });
  }, []);

  return { pathname: location.pathname, search: location.search, navigate };
}
