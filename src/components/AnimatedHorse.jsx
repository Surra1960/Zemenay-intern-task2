import { useEffect, useRef } from "react";

const PI = Math.PI;
const TWO_PI = PI * 2;
const HORSE_W = 25;
const HORSE_H = 21;
const PAD_RATIO = 0.22;
const TARGET_FPS = 24;
const GALLOP_MS = 500;

// Exact horse silhouette path (Jt from original bundle)
const HORSE_PATH =
  "M9.29116 0.0272083C9.42217 -0.0531878 9.587 0.0557584 9.5646 0.207872L9.4767 0.804552C9.45612 0.946414 9.61877 1.04135 9.73256 0.953966L10.8898 0.0652943C11.0134 -0.0292278 11.1912 0.06617 11.1808 0.221544L11.1134 1.23424C11.1052 1.35849 11.1683 1.47645 11.2736 1.54381C13.3379 2.86506 13.9644 5.08507 14.5021 8.11608C14.5302 8.27431 14.6658 8.39045 14.8263 8.39049H20.2843C20.7596 8.39059 21.276 8.67581 21.7824 9.12682C22.2892 9.57833 22.7886 10.1971 23.2277 10.8671C23.6669 11.5371 24.0471 12.2597 24.3175 12.9169C24.5877 13.5736 24.7492 14.1672 24.7492 14.5809C24.7491 15.3511 24.5303 15.7315 24.2951 15.9169C24.0609 16.1011 23.8122 16.0905 23.7521 16.0848C23.7435 16.084 23.7349 16.0839 23.7267 16.0838H19.6798C19.6052 16.0838 19.5497 16.0181 19.5255 15.9452C19.5014 15.8721 19.5055 15.7841 19.5587 15.7333C19.9361 15.3728 20.4523 14.6774 20.6574 13.4608C20.7423 12.9568 20.6679 12.5647 20.508 12.2938C20.3479 12.023 20.1013 11.8725 19.8419 11.8495C19.3244 11.8039 18.7441 12.2675 18.6857 13.3241C18.582 15.2001 18.662 19.0292 18.6818 19.8856C18.6838 19.9873 18.6015 20.0682 18.5001 20.0682H15.7453C15.6453 20.0682 15.5638 19.9874 15.5636 19.8876V15.1991C15.5636 15.111 15.4925 15.0392 15.4044 15.0389H14.7111C14.6229 15.0391 14.552 15.1092 14.5519 15.1971V19.8876C14.5518 19.9875 14.4702 20.0682 14.3703 20.0682H11.0949C10.9804 20.068 10.8951 19.9626 10.9181 19.8505L11.8673 15.2313C11.8877 15.1323 11.812 15.0393 11.7111 15.0389H9.03237C8.9441 15.0389 8.87221 15.1108 8.87221 15.1991V15.9422C8.87233 16.0144 8.92078 16.0777 8.99038 16.0965L10.2082 16.4227C10.2872 16.444 10.3428 16.5157 10.3429 16.5975V18.5184C10.3429 18.6184 10.2612 18.7 10.1613 18.7001H6.49624C6.39623 18.7001 6.31465 18.6184 6.3146 18.5184V15.6229C6.3146 15.4968 6.14303 15.4594 6.09096 15.5741L4.15639 19.8612C4.09956 19.9871 3.97418 20.0681 3.83608 20.0682H0.180807C0.0451768 20.0679 -0.0419036 19.924 0.0206503 19.8036L7.2521 5.88561C7.30736 5.77924 7.23033 5.65229 7.11049 5.65221H4.70131C4.61168 5.65221 4.53739 5.58666 4.5226 5.50182L4.51967 5.46471L4.6476 1.60729C4.65089 1.50973 4.73066 1.43256 4.82827 1.43248H6.95913C6.98855 1.43246 7.01802 1.42441 7.04311 1.40904L9.29116 0.0272083ZM8.23256 2.33776C8.04454 2.33796 7.89192 2.49054 7.89174 2.67858C7.89174 2.86676 8.04443 3.01919 8.23256 3.0194C8.42088 3.0194 8.57436 2.86689 8.57436 2.67858C8.57419 2.49041 8.42077 2.33776 8.23256 2.33776Z";

const RIG = {
  near: { clip: "-2,11.45 6.2,15.37 5.65,19.2 -2.29,15.1", pivot: [4.6, 14.6], disc: 1.6 },
  knee: { clip: "-2.18,14.89 5.69,18.92 5.3,22 -2.18,22", pivot: [3.24, 17.51], disc: 1.78 },
  far: { clip: "6.2,13.8 10.6,13.8 10.6,15 10.75,18.8 10.5,22 5.3,22 5.69,18.92 6.2,15.37", pivot: [7.6, 15.3], disc: 1.2 },
  hindFront: { clip: "10.6,13.8 15.05,13.8 15.05,22 10.5,22 10.75,18.8 10.6,15", pivot: [13.2, 15.3], disc: 1.3 },
  hindBack: { clip: "15.05,13.8 19.2,13.8 19.2,22 15.05,22", pivot: [17.1, 15.3], disc: 1.5 },
  head: { clip: "-2,10.01 16,2.15 16,-4 -2,-4", pivot: [7.2, 6], disc: 0 },
  tail: { clip: "19.2,25 19.2,14.5 19.84,11.85 24.53,6.4 30,6.4 30,25", pivot: [19.84, 11.85], disc: 0 },
};

// Body cutout polygons (xl from original bundle) so limb joints overlap seamlessly with torso
const BODY_HOLES = [
  "-2,11.8 6.2,15.7 6.2,22 -2,22",
  "6.2,15.3 19.2,15.3 19.2,22 6.2,22",
  "-2,5.72 7.4,5.72 16,1.35 16,-4 -2,-4",
  "19.2,25 19.2,14.5 19.84,11.85 28.14,6.4 30,6.4 30,25",
];

function tracePolygon(path, polyStr) {
  const tokens = polyStr.trim().split(/\s+/);
  for (let i = 0; i < tokens.length; i += 1) {
    const [px, py] = tokens[i].split(",").map(Number);
    if (i === 0) path.moveTo(px, py);
    else path.lineTo(px, py);
  }
  path.closePath();
}

let cachedMask = null;
function getHorseMask() {
  if (cachedMask) return cachedMask;
  const mark = new Path2D(HORSE_PATH);
  const body = new Path2D();
  body.rect(-10, -10, 50, 50);
  for (const hole of BODY_HOLES) {
    tracePolygon(body, hole);
  }

  const clips = {};
  for (const [key, val] of Object.entries(RIG)) {
    const path = new Path2D();
    tracePolygon(path, val.clip);
    clips[key] = path;
  }

  cachedMask = { mark, body, clips };
  return cachedMask;
}

const waveSin = (phase, offset) => Math.sin(TWO_PI * (phase - offset));
const waveCos = (phase, offset) => Math.max(0, Math.cos(TWO_PI * (phase - offset)));

function computePose({ phase, stride }) {
  return {
    lift: -0.7 * stride * Math.max(0, waveSin(phase, 0.62)),
    pitch: 3 * stride * waveSin(phase, 0.15),
    head: -5 * stride * waveSin(phase, 0.25),
    tail: stride * (-24 + 6 * waveSin(phase * 2, 0.1)),
    near: stride * (-4 + 18 * waveSin(phase, 0.55)),
    knee: -60 * stride * waveCos(phase, 0.55) ** 2,
    far: stride * 26 * waveSin(phase, 0.47),
    hindFront: stride * 24 * waveSin(phase, 0.08),
    hindBack: stride * 24 * waveSin(phase, 0),
  };
}

function stepGait({ phase, stride }, dt, active, gallopMs) {
  const nextStride = stride + ((active ? 1 : 0) - stride) * (1 - Math.exp(-dt / 0.1));
  return {
    phase: (phase + (dt * 1000) / gallopMs) % 1,
    stride: nextStride < 0.01 && !active ? 0 : nextStride,
  };
}

function drawRiggedHorse(ctx, pose) {
  const { mark, body, clips } = getHorseMask();
  if (Object.values(pose).every((v) => v === 0)) {
    ctx.fill(mark);
    return;
  }

  const rotatePart = (key, deg) => {
    const [px, py] = RIG[key].pivot;
    ctx.translate(px, py);
    ctx.rotate((deg * PI) / 180);
    ctx.translate(-px, -py);
  };

  const drawPart = (key) => {
    ctx.save();
    ctx.clip(clips[key]);
    ctx.fill(mark);
    ctx.restore();
    const {
      pivot: [dx, dy],
      disc: r,
    } = RIG[key];
    if (r) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, TWO_PI);
      ctx.fill();
    }
  };

  ctx.save();
  ctx.translate(0, pose.lift);
  ctx.translate(12.5, 12);
  ctx.rotate((pose.pitch * PI) / 180);
  ctx.translate(-12.5, -12);

  ctx.save();
  ctx.clip(body, "evenodd");
  ctx.fill(mark);
  ctx.restore();

  for (const key of ["far", "hindFront", "hindBack", "head", "tail"]) {
    ctx.save();
    rotatePart(key, pose[key]);
    drawPart(key);
    ctx.restore();
  }

  ctx.save();
  rotatePart("near", pose.near);
  drawPart("near");
  rotatePart("knee", pose.knee);
  drawPart("knee");
  ctx.restore();

  ctx.restore();
}

/**
 * Crisp articulated vector horse for the Built to move globe.
 * Uses the original 25x21 mark silhouette and joint-rigged gallop kinematics (ek/nk/dH).
 */
export default function AnimatedHorse({
  size = 84,
  color = "#FFFFFF",
  className = "",
  style,
  active = true,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const padX = HORSE_W * PAD_RATIO;
    const padY = HORSE_H * PAD_RATIO;
    const cssW = size * (1 + PAD_RATIO * 2);
    const cssH = size * (HORSE_H / HORSE_W) * (1 + PAD_RATIO * 2);
    const pxW = Math.max(1, Math.round(cssW * dpr));
    const pxH = Math.max(1, Math.round(cssH * dpr));

    if (canvas.width !== pxW || canvas.height !== pxH) {
      canvas.width = pxW;
      canvas.height = pxH;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scale = (size / HORSE_W) * dpr;

    let gait = { phase: 0.15, stride: active && !reduced ? 1 : 0 };
    let lastTime = performance.now();
    let lastDrawTime = -Infinity;
    let rafId = 0;
    let inView = true;

    const renderFrame = (pose) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, pxW, pxH);
      ctx.setTransform(scale, 0, 0, scale, padX * scale, padY * scale);
      ctx.fillStyle = color;
      drawRiggedHorse(ctx, pose);
    };

    if (reduced) {
      renderFrame(computePose({ phase: 0, stride: 0 }));
      return undefined;
    }

    const tick = (now) => {
      rafId = 0;
      if (!inView) return;

      if (now - lastDrawTime >= 1000 / TARGET_FPS) {
        const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;
        lastDrawTime = now;
        gait = stepGait(gait, dt, active, GALLOP_MS);
        renderFrame(computePose(gait));
      }

      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!rafId && inView) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) {
        start();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    });

    io.observe(canvas);
    renderFrame(computePose(gait));
    start();

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      io.disconnect();
    };
  }, [size, color, active]);

  const cssW = Math.round(size * (1 + PAD_RATIO * 2));
  const cssH = Math.round(size * (HORSE_H / HORSE_W) * (1 + PAD_RATIO * 2));
  const combinedClass = className ? `values-horse-canvas ${className}` : "values-horse-canvas";

  return (
    <canvas
      ref={canvasRef}
      className={combinedClass}
      style={{ "--horse-w": `${cssW}px`, "--horse-h": `${cssH}px`, ...style }}
      aria-hidden="true"
    />
  );
}
