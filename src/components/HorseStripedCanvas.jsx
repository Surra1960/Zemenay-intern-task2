import { useEffect, useRef } from "react";

/**
 * The Andreas footer horse: a rigged horse-head brand mark filled with
 * diagonal stripes. Gallops when the pointer is over the lower part of the
 * horse, idles otherwise. Ported from the original site's footer horse.
 */
const PI = Math.PI;

// Horse-head brand mark (same path as the favicon).
const JT =
  "M9.29116 0.0272083C9.42217 -0.0531878 9.587 0.0557584 9.5646 0.207872L9.4767 0.804552C9.45612 0.946414 9.61877 1.04135 9.73256 0.953966L10.8898 0.0652943C11.0134 -0.0292278 11.1912 0.06617 11.1808 0.221544L11.1134 1.23424C11.1052 1.35849 11.1683 1.47645 11.2736 1.54381C13.3379 2.86506 13.9644 5.08507 14.5021 8.11608C14.5302 8.27431 14.6658 8.39045 14.8263 8.39049H20.2843C20.7596 8.39059 21.276 8.67581 21.7824 9.12682C22.2892 9.57833 22.7886 10.1971 23.2277 10.8671C23.6669 11.5371 24.0471 12.2597 24.3175 12.9169C24.5877 13.5736 24.7492 14.1672 24.7492 14.5809C24.7491 15.3511 24.5303 15.7315 24.2951 15.9169C24.0609 16.1011 23.8122 16.0905 23.7521 16.0848C23.7435 16.084 23.7349 16.0839 23.7267 16.0838H19.6798C19.6052 16.0838 19.5497 16.0181 19.5255 15.9452C19.5014 15.8721 19.5055 15.7841 19.5587 15.7333C19.9361 15.3728 20.4523 14.6774 20.6574 13.4608C20.7423 12.9568 20.6679 12.5647 20.508 12.2938C20.3479 12.023 20.1013 11.8725 19.8419 11.8495C19.3244 11.8039 18.7441 12.2675 18.6857 13.3241C18.582 15.2001 18.662 19.0292 18.6818 19.8856C18.6838 19.9873 18.6015 20.0682 18.5001 20.0682H15.7453C15.6453 20.0682 15.5638 19.9874 15.5636 19.8876V15.1991C15.5636 15.111 15.4925 15.0392 15.4044 15.0389H14.7111C14.6229 15.0391 14.552 15.1092 14.5519 15.1971V19.8876C14.5518 19.9875 14.4702 20.0682 14.3703 20.0682H11.0949C10.9804 20.068 10.8951 19.9626 10.9181 19.8505L11.8673 15.2313C11.8877 15.1323 11.812 15.0393 11.7111 15.0389H9.03237C8.9441 15.0389 8.87221 15.1108 8.87221 15.1991V15.9422C8.87233 16.0144 8.92078 16.0777 8.99038 16.0965L10.2082 16.4227C10.2872 16.444 10.3428 16.5157 10.3429 16.5975V18.5184C10.3429 18.6184 10.2612 18.7 10.1613 18.7001H6.49624C6.39623 18.7001 6.31465 18.6184 6.3146 18.5184V15.6229C6.3146 15.4968 6.14303 15.4594 6.09096 15.5741L4.15639 19.8612C4.09956 19.9871 3.97418 20.0681 3.83608 20.0682H0.180807C0.0451768 20.0679 -0.0419036 19.924 0.0206503 19.8036L7.2521 5.88561C7.30736 5.77924 7.23033 5.65229 7.11049 5.65221H4.70131C4.61168 5.65221 4.53739 5.58666 4.5226 5.50182L4.51967 5.46471L4.6476 1.60729C4.65089 1.50973 4.73066 1.43256 4.82827 1.43248H6.95913C6.98855 1.43246 7.01802 1.42441 7.04311 1.40904L9.29116 0.0272083ZM8.23256 2.33776C8.04454 2.33796 7.89192 2.49054 7.89174 2.67858C7.89174 2.86676 8.04443 3.01919 8.23256 3.0194C8.42088 3.0194 8.57436 2.86689 8.57436 2.67858C8.57419 2.49041 8.42077 2.33776 8.23256 2.33776Z";

const ZS = 0.2;
const RF = 0.85;
const gn = (e, t) => Math.sin(PI * (e - t));
const uF = (e, t) => Math.max(0, Math.cos(PI * (e - t)));

const AU = {
  near: { clip: "-2,11.45 6.2,15.37 5.65,19.2 -2.29,15.1", pivot: [4.6, 14.6], disc: 1.6 },
  knee: { clip: "-2.18,14.89 5.69,18.92 5.3,22 -2.18,22", pivot: [3.24, 17.51], disc: 1.78 },
  far: { clip: "6.2,13.8 10.6,13.8 10.6,15 10.75,18.8 10.5,22 5.3,22 5.69,18.92 6.2,15.37", pivot: [7.6, 15.3], disc: 1.2 },
  hindFront: { clip: "10.6,13.8 15.05,13.8 15.05,22 10.5,22 10.75,18.8 10.6,15", pivot: [13.2, 15.3], disc: 1.3 },
  hindBack: { clip: "15.05,13.8 19.2,13.8 19.2,22 15.05,22", pivot: [17.1, 15.3], disc: 1.5 },
  head: { clip: "-2,10.01 16,2.15 16,-4 -2,-4", pivot: [7.2, 6], disc: 0 },
  tail: { clip: "19.2,25 19.2,14.5 19.84,11.85 24.53,6.4 30,6.4 30,25", pivot: [19.84, 11.85], disc: 0 },
};

const TK = {
  ...AU,
  near: { clip: "1,13.48 2.82,14.35 4.39,15.1 5.96,15.85 6.2,16 5.69,18.92 -2.18,14.89", pivot: [4.39, 15.1], disc: 1.74 },
  far: { clip: "6.2,15.75 10.6,15.75 10.75,18.8 10.5,22 5.3,22 5.69,18.92 6.2,16", pivot: [7.59, 15.75], disc: 1.28 },
  hindFront: { clip: "10.6,15.08 11.84,15.33 13.18,15.6 15.05,15.6 15.05,22 10.5,22 10.75,18.8", pivot: [13.18, 15.6], disc: 1.37 },
  hindBack: { clip: "15.05,15.4 19.2,15.4 19.2,22 15.05,22", pivot: [17.1, 15.4], disc: 1.535 },
};

function ek({ phase: e, stride: t }) {
  return {
    lift: -0.7 * t * Math.max(0, gn(e, 0.62)),
    pitch: 3 * t * gn(e, 0.15),
    head: -5 * t * gn(e, 0.25),
    tail: t * (-24 + 6 * gn(e * 2, 0.1)),
    near: t * (-4 + 18 * gn(e, 0.55)),
    knee: -60 * t * uF(e, 0.55) ** 2,
    far: t * 26 * gn(e, 0.47),
    hindFront: t * 24 * gn(e, 0.08),
    hindBack: t * 24 * gn(e, 0),
  };
}

function poly(pts) {
  const pairs = pts.trim().split(/\s+/);
  const out = [];
  for (let i = 0; i < pairs.length; i += 2) {
    out.push([Number(pairs[i]), Number(pairs[i + 1])]);
  }
  return out;
}

function buildMask(striped) {
  const rig = striped ? TK : AU;
  const mark = new Path2D(JT);
  const body = new Path2D();
  body.rect(-10, -10, 50, 50);
  const clips = {};
  for (const [key, val] of Object.entries(rig)) {
    const p = new Path2D();
    const pts = poly(val.clip);
    if (pts.length > 0) {
      p.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i += 1) p.lineTo(pts[i][0], pts[i][1]);
      p.closePath();
    }
    clips[key] = p;
  }
  return { mark, body, clips, rig };
}

const maskCache = new Map();
function getMask(striped) {
  const key = striped ? 1 : 0;
  let m = maskCache.get(key);
  if (!m) {
    m = buildMask(striped);
    maskCache.set(key, m);
  }
  return m;
}

function nk(ctx, pose, striped = false) {
  const { mark, body, clips, rig } = getMask(striped);
  if (Object.values(pose).every((c) => c === 0)) {
    ctx.fill(mark);
    return;
  }
  const apply = (key, deg) => {
    const [px, py] = rig[key].pivot;
    ctx.translate(px, py);
    ctx.rotate((deg * PI) / 180);
    ctx.translate(-px, -py);
  };
  const drawPart = (key) => {
    ctx.save();
    ctx.clip(clips[key]);
    ctx.fill(mark);
    ctx.restore();
    const { pivot: [dx, dy], disc: r } = rig[key];
    if (r) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, PI * 2);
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
    apply(key, pose[key]);
    drawPart(key);
    ctx.restore();
  }

  ctx.save();
  apply("near", pose.near);
  drawPart("near");
  apply("knee", pose.knee);
  drawPart("knee");
  ctx.restore();

  ctx.restore();
}

function drawStripes(ctx, transform, box, spacing, lineColor, progress, drawHorse) {
  const c = box.w / 25;
  const d = box.w * (21 / 25);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (progress <= 0) return;

  ctx.setTransform(transform, 0, 0, transform, 0, 0);
  ctx.save();

  const p = drawHorse ? ZS : 0;
  const f = {
    x: box.x - box.w * p,
    y: box.y - d * p,
    w: box.w * (1 + 2 * p),
    h: d * (1 + 2 * p),
  };
  const h = f.y + f.h * (1 - progress);

  ctx.beginPath();
  ctx.rect(f.x, h, f.w, f.y + f.h - h);
  ctx.clip();

  ctx.strokeStyle = lineColor;
  ctx.lineWidth = spacing;
  ctx.beginPath();
  for (let m = f.x - f.h; m < f.x + f.w; m += spacing) {
    ctx.moveTo(m, f.y + f.h);
    ctx.lineTo(m + f.h, f.y);
  }
  ctx.stroke();
  ctx.restore();

  if (drawHorse) {
    const qt = new OffscreenCanvas(ctx.canvas.width, ctx.canvas.height);
    const mctx = qt.getContext("2d");
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.clearRect(0, 0, qt.width, qt.height);
    mctx.setTransform(transform * c, 0, 0, transform * c, transform * box.x, transform * box.y);
    drawHorse(mctx);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(qt, 0, 0);
    ctx.restore();
  }
}

export default function HorseStripedCanvas({ deep = "#00AAFF" }) {
  const canvasRef = useRef(null);
  const frameRef = useRef(0);
  const lastTimeRef = useRef(0);
  const phaseRef = useRef(RF);
  const gallopTargetRef = useRef(0);
  const reducedRef = useRef(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const computeBox = (w, h) => {
      const bandW = w;
      const bandH = bandW * (21 / 25);
      const bx = 0;
      const by = Math.max(0, h - bandH);
      return { x: bx, y: by, w: bandW, h: bandH };
    };

    const draw = (now) => {
      const w = canvas.clientWidth || 720;
      const h = canvas.clientHeight || 420;
      const box = computeBox(w, h);

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const transform = dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      const elapsed = reducedRef.current ? 0 : (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      const galloping = !reducedRef.current && gallopTargetRef.current > 0;
      if (galloping) {
        phaseRef.current = (phaseRef.current + elapsed * 6) % 1;
      }

      const pose = ek({ phase: phaseRef.current, stride: galloping ? 1 : 0 });
      const drawHorse = (mctx) => nk(mctx, pose, true);

      drawStripes(ctx, transform, box, 3.8, deep, 1, drawHorse);

      if (!reducedRef.current) {
        frameRef.current = requestAnimationFrame(draw);
      }
    };

    const start = () => {
      lastTimeRef.current = performance.now();
      if (!frameRef.current) frameRef.current = requestAnimationFrame(draw);
    };

    const onPointerMove = (e) => {
      if (reducedRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const scale = rect.width / Math.max(canvas.offsetWidth, 1) || 1;
      const y = (e.clientY - rect.top) / scale;
      const band = computeBox(rect.width, rect.height);
      const threshold = Math.max(band.y - band.h, 0);
      gallopTargetRef.current = y > threshold ? 6 : 0;
      if (gallopTargetRef.current > 0) start();
    };

    const onPointerLeave = () => {
      gallopTargetRef.current = 0;
    };

    const onPointerUp = (e) => {
      if (e.pointerType === "touch") {
        gallopTargetRef.current = gallopTargetRef.current > 0 ? 0 : 6;
        if (gallopTargetRef.current > 0) start();
      }
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointerup", onPointerUp);

    start();

    return () => {
      cancelAnimationFrame(frameRef.current);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointerup", onPointerUp);
    };
  }, [deep]);

  return (
    <canvas
      ref={canvasRef}
      className="site-footer-horse"
      aria-hidden="true"
      style={{
        width: "min(760px, 92vw)",
        height: "min(460px, 52vh)",
        display: "block",
        pointerEvents: "auto",
      }}
    />
  );
}
