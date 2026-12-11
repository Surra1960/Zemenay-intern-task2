import { useCallback, useEffect, useState } from "react";
import { TASTE_NOTES } from "../data/notes";
import { CASE_STUDIES } from "../data/work";

function getPageTitle(pathname) {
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
  const [pathname, setPathname] = useState(() => window.location.pathname || "/");

  useEffect(() => {
    document.title = getPageTitle(pathname);
  }, [pathname]);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname || "/");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((rawHref) => {
    const url = new URL(rawHref, window.location.origin);
    const nextPath = url.pathname || "/";
    const hash = url.hash;

    if (nextPath !== window.location.pathname || hash !== window.location.hash) {
      window.history.pushState({}, "", nextPath + hash);
    }

    setPathname(nextPath);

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

  return { pathname, navigate };
}
