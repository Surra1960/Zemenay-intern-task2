import { useEffect, useMemo, useRef, useState } from "react";
import TicketCard from "../components/TicketCard";
import { HERO_COPY, HERO_TIMING, PASS_ROLES } from "../data/hero";
import {
  createSeedPatternDataUrl,
  drawMouthShadeCanvas,
  fillDitherCell,
  mulberry32,
} from "../utils/sky";
import "../styles/hero.css";

function Word({ children, index }) {
  return (
    <span
      className="word"
      data-side={index % 2 === 0 ? "left" : "right"}
      style={{ "--i": index }}
    >
      <span className="mark" />
      <span className="text">{children}</span>
    </span>
  );
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

export default function Hero({ visitorPass, onOpenPass, onPullChange }) {
  const heroRef = useRef(null);
  const stickyRef = useRef(null);
  const skyCanvasRef = useRef(null);
  const shadeCanvasRef = useRef(null);
  const copyRef = useRef(null);
  const titleRef = useRef(null);
  const bioRef = useRef(null);
  const slotRef = useRef(null);

  const [swapped, setSwapped] = useState(false);
  const [cubeLanded, setCubeLanded] = useState(false);
  const [isPeeking, setIsPeeking] = useState(false);
  const [showTip, setShowTip] = useState(false);

  const stateRef = useRef({
    progress: 0,
    peeking: false,
    requestedVisitor: false,
    swapped: false,
    landed: false,
  });

  const seedDataUrl = useMemo(
    () =>
      createSeedPatternDataUrl(
        visitorPass.inkConfig.deep,
        visitorPass.inkConfig.mid,
        "#FFFFFF"
      ),
    [visitorPass.inkConfig.deep, visitorPass.inkConfig.mid]
  );

  useEffect(() => {
    onPullChange?.(HERO_TIMING.peek + 24);
  }, [onPullChange]);

  useEffect(() => {
    stateRef.current.peeking = isPeeking;
  }, [isPeeking]);

  // 3rd-visit auto-print prompt once cube lands
  useEffect(() => {
    if (!cubeLanded || !visitorPass.isThirdVisitDue) return undefined;
    const timer = window.setTimeout(() => {
      onOpenPass?.();
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [cubeLanded, visitorPass.isThirdVisitDue, onOpenPass]);

  // Touch device one-time auto-peek
  useEffect(() => {
    if (!cubeLanded) return undefined;
    const isCoarse = window.matchMedia("(hover: none)").matches;
    if (!isCoarse) return undefined;
    try {
      if (sessionStorage.getItem("pass:peeked")) return undefined;
      sessionStorage.setItem("pass:peeked", "1");
    } catch {
      return undefined;
    }

    const startTimer = window.setTimeout(() => {
      setIsPeeking(true);
    }, 450);
    const endTimer = window.setTimeout(() => {
      setIsPeeking(false);
    }, 1850);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [cubeLanded]);

  // Main Hero 2D Sky Canvas + Scroll Choreography
  useEffect(() => {
    const heroEl = heroRef.current;
    const stickyEl = stickyRef.current;
    const canvas = skyCanvasRef.current;
    if (!heroEl || !stickyEl || !canvas) return undefined;

    const stageEl = heroEl.closest('[data-stage="true"]');
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let lastDraw = 0;
    let frameSeedOffset = 0;
    const rand = mulberry32(12);
    const baseNoise = [];
    for (let i = 0; i < 6400; i += 1) baseNoise.push(rand());

    const computeScrollProgress = () => {
      if (reducedMotion) return 1;
      const heroRect = heroEl.getBoundingClientRect();
      const stickyRect = stickyEl.getBoundingClientRect();
      const travel = Math.max(1, heroRect.height - stickyRect.height);
      const scrolledIntoHero = -heroRect.top;
      return clamp(scrolledIntoHero / travel, 0, 1);
    };

    const drawFrame = (now) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = stickyEl.clientWidth || window.innerWidth;
      const h = stickyEl.clientHeight || window.innerHeight;
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const progress = computeScrollProgress();
      stateRef.current.progress = progress;

      const outVal = clamp(progress / 0.3, 0, 1);
      stickyEl.style.setProperty("--out", String(outVal));
      stickyEl.style.setProperty("--bio", "1");

      if (progress >= HERO_TIMING.visitorFetchThreshold && !stateRef.current.requestedVisitor) {
        stateRef.current.requestedVisitor = true;
        visitorPass.requestVisitorRecord();
      }

      const nextSwapped = progress >= HERO_TIMING.swapThreshold;
      if (nextSwapped !== stateRef.current.swapped) {
        stateRef.current.swapped = nextSwapped;
        setSwapped(nextSwapped);
      }

      const flyT = easeOutCubic(
        clamp(
          (progress - HERO_TIMING.cubeFlyStart) / HERO_TIMING.cubeFlyDuration,
          0,
          1
        )
      );
      const nextLanded = flyT >= 1;
      if (nextLanded !== stateRef.current.landed) {
        stateRef.current.landed = nextLanded;
        setCubeLanded(nextLanded);
      }

      // Compute sky dissolve (0.05..0.55)
      const skyVisibility = clamp(1 - (progress - 0.05) / 0.5, 0, 1);
      const deep = visitorPass.inkConfig.deep;
      const mid = visitorPass.inkConfig.mid;
      const pale = "#FFFFFF";

      ctx.fillStyle = pale;
      ctx.fillRect(0, 0, targetW, targetH);

      const cell = Math.max(10, Math.round(HERO_TIMING.cellSize * dpr));
      const cols = Math.ceil(targetW / cell);
      const rows = Math.ceil(targetH / cell);

      const titleRect = titleRef.current?.getBoundingClientRect();
      const bioRect = bioRef.current?.getBoundingClientRect();
      const stickyRect = stickyEl.getBoundingClientRect();

      const clearPaddingX = 36 * dpr;
      const clearPaddingY = 24 * dpr;

      const isInsideTextHalo = (px, py) => {
        const cx = px + cell * 0.5;
        const cy = py + cell * 0.5;
        if (titleRect) {
          const left = (titleRect.left - stickyRect.left) * dpr - clearPaddingX;
          const right = (titleRect.right - stickyRect.left) * dpr + clearPaddingX;
          const top = (titleRect.top - stickyRect.top) * dpr - clearPaddingY;
          const bottom = (titleRect.bottom - stickyRect.top) * dpr + clearPaddingY;
          if (cx >= left && cx <= right && cy >= top && cy <= bottom) return true;
        }
        if (bioRect) {
          const left = (bioRect.left - stickyRect.left) * dpr - clearPaddingX * 0.7;
          const right = (bioRect.right - stickyRect.left) * dpr + clearPaddingX * 0.7;
          const top = (bioRect.top - stickyRect.top) * dpr - clearPaddingY * 0.6;
          const bottom = (bioRect.bottom - stickyRect.top) * dpr + clearPaddingY * 0.6;
          if (cx >= left && cx <= right && cy >= top && cy <= bottom) return true;
        }
        return false;
      };

      if (skyVisibility > 0.01) {
        const peekPx = HERO_TIMING.peek * dpr;
        for (let y = 0; y < rows; y += 1) {
          for (let x = 0; x < cols; x += 1) {
            const px = x * cell;
            const py = y * cell;
            if (isInsideTextHalo(px, py)) continue;

            const nx = x / Math.max(1, cols);
            const ny = y / Math.max(1, rows);
            const edgeTop = Math.max(0, 1 - ny * 4.2);
            const edgeBottom = Math.max(
              0,
              1 - Math.max(0, (targetH - peekPx - py) / (targetH * 0.28))
            );
            const edgeSides = Math.max(0, 1 - Math.min(nx, 1 - nx) * 5.2);
            const borderMask = Math.max(edgeTop, edgeBottom * 0.9, edgeSides * 0.75);

            const drift = reducedMotion ? 0 : frameSeedOffset;
            const wave =
              (Math.sin((nx + drift) * 6.2 + ny * 3.1) +
                Math.cos(nx * 11.4 - ny * 7.8) * 0.5 +
                1.5) /
              3;
            const noise = baseNoise[(y * 131 + x * 17) % baseNoise.length];
            const score = borderMask * 0.72 + wave * 0.35 + noise * 0.18 - (1 - skyVisibility) * 1.15;

            let tone = 0;
            if (score > 0.85) tone = 4;
            else if (score > 0.68) tone = 3;
            else if (score > 0.52) tone = 2;
            else if (score > 0.38) tone = 1;

            if (tone > 0) {
              fillDitherCell(ctx, px, py, cell, tone, deep, mid, pale);
            }
          }
        }
      }

      // Cube computation & parabolic flight into <span class="slot">
      const slotRect = slotRef.current?.getBoundingClientRect();
      if (slotRect && slotRect.width > 0) {
        const slotCenterX = slotRect.left - stickyRect.left + slotRect.width / 2;
        const slotCenterY = slotRect.top - stickyRect.top + slotRect.height / 2;
        const targetCubeSize = Math.max(24, slotRect.width * 1.32);

        const homeX = w * 0.68;
        const homeY = h * 0.14;
        const homeSize = Math.min(112, Math.max(56, w * 0.08));

        const curX = homeX + (slotCenterX - homeX) * flyT;
        const arcOffset = Math.sin(Math.PI * flyT) * h * 0.08;
        const curY = homeY + (slotCenterY - homeY) * flyT - arcOffset;
        const curSize = homeSize + (targetCubeSize - homeSize) * flyT;

        // Draw cube only once it begins flying (or faintly in sky)
        const cubeAlpha = progress < 0.52 ? skyVisibility : 1;
        if (cubeAlpha > 0.05) {
          const cubeCols = HERO_TIMING.cubeCells;
          const cubePx = Math.round(curSize * dpr);
          const subCell = cubePx / cubeCols;
          const originX = Math.round(curX * dpr - cubePx / 2);
          const originY = Math.round(curY * dpr - cubePx / 2);

          const openAmt = nextLanded && stateRef.current.peeking ? 1 : 0;
          const mouthShift = openAmt * Math.max(4, Math.round(cubePx * 0.14));

          ctx.save();
          ctx.globalAlpha = cubeAlpha;

          for (let cy = 0; cy < cubeCols; cy += 1) {
            for (let cx = 0; cx < cubeCols; cx += 1) {
              // Rounding corners slightly on the 14x14 cube
              const isCorner =
                (cx === 0 || cx === cubeCols - 1) &&
                (cy === 0 || cy === cubeCols - 1);
              if (isCorner) continue;

              const n = baseNoise[(cy * 53 + cx * 29 + 19) % baseNoise.length];
              const wave = (Math.sin(cx * 0.45 + cy * 0.35) + 1) * 0.5;
              const v = wave * 0.65 + n * 0.35;
              const tone = v > 0.72 ? 4 : v > 0.52 ? 3 : v > 0.32 ? 2 : 1;

              let yOffset = 0;
              if (cy >= cubeCols - 2) {
                yOffset = mouthShift * 0.55;
              } else if (cy >= cubeCols - 4) {
                yOffset = -mouthShift * 0.35;
              }

              fillDitherCell(
                ctx,
                Math.round(originX + cx * subCell),
                Math.round(originY + cy * subCell + yOffset),
                Math.ceil(subCell),
                tone,
                deep,
                mid,
                pale
              );
            }
          }

          // Interior printer mouth slot when peeking
          if (openAmt > 0) {
            const slotLeft = originX + Math.round(subCell * 2);
            const slotW = Math.round(cubePx - subCell * 4);
            const slotTop = originY + Math.round(subCell * (cubeCols - 3) - mouthShift * 0.2);
            const slotH = Math.max(4, Math.round(mouthShift * 0.95));

            ctx.fillStyle = "#003C66";
            ctx.fillRect(slotLeft, slotTop, slotW, Math.ceil(slotH * 0.45));
            ctx.fillStyle = "#002440";
            ctx.fillRect(
              slotLeft,
              slotTop + Math.ceil(slotH * 0.45),
              slotW,
              Math.floor(slotH * 0.55)
            );
          }

          ctx.restore();
        }

        // Sync landed CSS variables for button.pass-cube, .feed, and canvas.shade
        if (nextLanded) {
          const feedW = curSize * 0.6428;
          const feedScale = feedW / 360;
          const feedX = curX - feedW / 2;
          const feedY = curY + curSize * 0.355;
          const mouthMax = curSize * 0.148;

          stickyEl.style.setProperty("--feed-x", `${feedX}px`);
          stickyEl.style.setProperty("--feed-y", `${feedY}px`);
          stickyEl.style.setProperty("--feed-w", `${feedW}px`);
          stickyEl.style.setProperty("--feed-scale", String(feedScale));
          stickyEl.style.setProperty("--mouth-max", `${mouthMax}px`);
          stickyEl.style.setProperty("--cube-x", `${curX}px`);
          stickyEl.style.setProperty("--cube-y", `${curY}px`);
          stickyEl.style.setProperty("--cube-size", `${curSize}px`);

          const shadeEl = shadeCanvasRef.current;
          if (shadeEl) {
            if (stateRef.current.peeking) {
              const shadeH = Math.max(4, Math.round(mouthMax * 0.45));
              shadeEl.removeAttribute("hidden");
              shadeEl.style.left = `${feedX}px`;
              shadeEl.style.top = `${feedY}px`;
              shadeEl.style.width = `${feedW}px`;
              shadeEl.style.height = `${shadeH}px`;
              drawMouthShadeCanvas(shadeEl, feedW, shadeH, "rgba(0, 44, 78, 0.72)");
            } else {
              shadeEl.setAttribute("hidden", "");
            }
          }
        }
      }

      if (!reducedMotion && now - lastDraw > 1000 / 24) {
        frameSeedOffset += 0.0025;
        lastDraw = now;
      }
    };

    const tick = (now) => {
      drawFrame(now);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    drawFrame(performance.now());
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    const onScroll = () => drawFrame(performance.now());
    const onResize = () => drawFrame(performance.now());

    stageEl?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      stageEl?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [visitorPass]);

  const stickyClasses = [
    "sticky",
    swapped ? "swapped" : "",
    cubeLanded ? "cube-landed" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const tightClasses = ["tight", visitorPass.pass.kept ? "gathered" : ""]
    .filter(Boolean)
    .join(" ");

  const activeRoleLabel =
    PASS_ROLES.find((r) => r.id === visitorPass.pass.role)?.label || "";

  return (
    <section ref={heroRef} className="block hero">
      <div
        className={tightClasses}
        style={{
          "--screens": HERO_TIMING.screens,
          "--peek": `${HERO_TIMING.peek}px`,
          "--word": `${HERO_TIMING.wordMs}ms`,
          "--stagger": `${HERO_TIMING.staggerMs}ms`,
          "--delay": `${HERO_TIMING.delayMs}ms`,
        }}
      >
        <div className="scroller">
          <div className="stage">
            <div
              ref={stickyRef}
              className={stickyClasses}
              style={{
                "--seed": seedDataUrl ? `url(${seedDataUrl})` : undefined,
              }}
            >
              <canvas
                ref={skyCanvasRef}
                className="sky"
                aria-hidden="true"
              />

              <div ref={copyRef} className="copy">
                <h1
                  ref={titleRef}
                  className="title"
                  aria-label={HERO_COPY.ariaLabel}
                >
                  {!visitorPass.pass.kept && (
                    <span className="before" aria-hidden="true">
                      {HERO_COPY.beforeWords.map((word, index) => (
                        <Word key={word} index={index}>
                          {word}
                        </Word>
                      ))}
                    </span>
                  )}

                  <span className="after" aria-hidden="true">
                    <Word index={0}>{HERO_COPY.afterLead}</Word>
                    <span ref={slotRef} className="slot" />
                    {HERO_COPY.afterRestWords.map((word, idx) => (
                      <Word key={word} index={idx + 1}>
                        {word}
                      </Word>
                    ))}
                  </span>
                </h1>

                <p ref={bioRef} className="bio">
                  {HERO_COPY.bio}
                </p>
              </div>

              <span
                className="slot-mark"
                data-pass-slot=""
                aria-hidden="true"
              />

              <button
                type="button"
                className="pass-cube"
                aria-label="Your visitor pass"
                onMouseEnter={() => {
                  setIsPeeking(true);
                  setShowTip(true);
                }}
                onMouseLeave={() => {
                  setIsPeeking(false);
                  setShowTip(false);
                }}
                onFocus={() => setIsPeeking(true)}
                onBlur={() => setIsPeeking(false)}
                onClick={() => onOpenPass?.()}
              >
                {showTip && (
                  <span className="tip" aria-hidden="true">
                    Your visitor pass
                  </span>
                )}
              </button>

              {cubeLanded && (
                <span className="feed" aria-hidden="true">
                  <span className={`paper${isPeeking ? " peeking" : ""}`}>
                    <TicketCard
                      number={visitorPass.pass.number}
                      formattedNumber={visitorPass.formattedNumber}
                      holderName={visitorPass.pass.holderName}
                      firstVisit={visitorPass.firstVisitFormatted}
                      visits={visitorPass.pass.visits}
                      passId={visitorPass.pass.passId}
                      ink={visitorPass.pass.ink}
                      role={activeRoleLabel}
                    />
                  </span>
                </span>
              )}

              <canvas
                ref={shadeCanvasRef}
                className="shade"
                aria-hidden="true"
                hidden
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
