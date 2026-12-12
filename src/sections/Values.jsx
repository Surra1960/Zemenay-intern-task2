import { useEffect, useRef, useState } from "react";
import GlobeCanvas from "../components/GlobeCanvas";
import { ArrowUpRightIcon } from "../components/Icons";
import AnimatedHorse from "../components/AnimatedHorse";
import ManifestoDialog from "../components/ManifestoDialog";
import { VALUES_COPY } from "../data/values";
import { fillDitherCell, mulberry32 } from "../utils/sky";
import "../styles/values.css";

function SeamCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round((canvas.clientWidth || window.innerWidth) * dpr));
      const h = Math.round(56 * dpr);
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const cell = Math.max(8, Math.round(14 * dpr));
      const cols = Math.ceil(w / cell);
      const rows = Math.ceil(h / cell);
      const rand = mulberry32(99);

      for (let y = 0; y < rows; y += 1) {
        const ratio = y / Math.max(1, rows - 1);
        for (let x = 0; x < cols; x += 1) {
          if (rand() < ratio * 0.95) {
            fillDitherCell(ctx, x * cell, y * cell, cell, 4, "#FFFFFF", "#FFFFFF", "#FFFFFF");
          }
        }
      }
    };
    render();
    window.addEventListener("resize", render);
    return () => window.removeEventListener("resize", render);
  }, []);

  return (
    <div className="seam" aria-hidden="true">
      <canvas ref={ref} className="seam-canvas" />
    </div>
  );
}

export default function Values({ inkConfig }) {
  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const [manifestoOpen, setManifestoOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    if (!section || !sticky) return undefined;

    const stage = section.closest('[data-stage="true"]');
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const update = () => {
      if (reducedMotion) {
        sticky.style.setProperty("--blue", "1");
        sticky.style.setProperty("--labels", "1");
        sticky.style.setProperty("--copy", "1");
        setProgress(1);
        return;
      }
      const rect = section.getBoundingClientRect();
      const sRect = sticky.getBoundingClientRect();
      const travel = Math.max(1, rect.height - sRect.height);
      const p = Math.max(0, Math.min(1, -rect.top / travel));

      // Background turns blue/ink quickly, globe labels show immediately, copy enters near settled view
      const blue = Math.max(0, Math.min(1, (p + 0.12) / 0.24));
      const labels = Math.max(0, Math.min(1, (p + 0.12) / 0.2));
      const copy = Math.max(0, Math.min(1, (p - 0.28) / 0.24));
      sticky.style.setProperty("--blue", String(blue));
      sticky.style.setProperty("--labels", String(labels));
      sticky.style.setProperty("--copy", String(copy));
      setProgress(p);
    };

    update();
    stage?.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      stage?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Compute horse position along the route (Poland -> Netherlands -> Center/US)
  const smooth = (x) => x * x * (3 - 2 * x);
  const leg1 = smooth(Math.max(0, Math.min(1, (progress - 0.12) / 0.28)));
  const leg2 = smooth(Math.max(0, Math.min(1, (progress - 0.45) / 0.4)));
  const routeX = progress < 0.45 ? 245 + (268 - 245) * leg1 : 268 + (200 - 268) * leg2;
  const routeY = progress < 0.45 ? 108 + (122 - 108) * leg1 : 122 + (205 - 122) * leg2;
  const horseLeftPct = (routeX / 400) * 100;
  const horseTopPct = (routeY / 400) * 100;

  return (
    <>
      <div id="about" ref={sectionRef} className="block values">
        <div className="values-stage">
          <div ref={stickyRef} className="values-sticky">
            <div className="values-globe-wrap">
              <GlobeCanvas
                progress={progress}
                deep={inkConfig.deep}
                mid={inkConfig.mid}
              />

              <div className="values-globe-overlay" aria-hidden="true">
                <svg className="values-route-svg" viewBox="0 0 400 400" fill="none">
                  <path
                    d="M200 205 L245 108 L268 122 L200 205"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <circle cx="245" cy="108" r="4" fill="#FFFFFF" />
                  <circle cx="268" cy="122" r="4" fill="#FFFFFF" />
                  <circle cx={routeX} cy={routeY} r="4.5" fill="#FFFFFF" />
                </svg>

                <AnimatedHorse
                  size={84}
                  className="values-horse"
                  style={{
                    left: `${horseLeftPct}%`,
                    top: `${horseTopPct}%`,
                  }}
                />

                <span className="values-pin values-pin-pl">
                  <span>🇵🇱</span>
                  <span>Poland</span>
                </span>
                <span className="values-pin values-pin-nl">
                  <span>🇳🇱</span>
                  <span>The Netherlands</span>
                </span>
                <span className="values-pin values-pin-cal">
                  <span className="values-pin-badge">Cal</span>
                  <span>Time Engineer</span>
                </span>
              </div>
            </div>

            <div className="values-copy">
              <h2>{VALUES_COPY.heading}</h2>
              <div className="values-right">
                <p>{VALUES_COPY.body}</p>
                {!manifestoOpen && (
                  <div className="values-cta-group">
                    <button
                      type="button"
                      className="values-cta-pill"
                      onClick={() => setManifestoOpen(true)}
                    >
                      {VALUES_COPY.cta}
                    </button>
                    <button
                      type="button"
                      className="values-cta-circle"
                      aria-label={VALUES_COPY.cta}
                      onClick={() => setManifestoOpen(true)}
                    >
                      <ArrowUpRightIcon size={15} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <SeamCanvas />

      <ManifestoDialog
        isOpen={manifestoOpen}
        onClose={() => setManifestoOpen(false)}
        inkConfig={inkConfig}
      />
    </>
  );
}
