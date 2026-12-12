import { useEffect, useRef } from "react";

const PI = Math.PI;
const TWO_PI = PI * 2;

// Horse-head brand mark (exact original path Jt).
const JT =
  "M9.29116 0.0272083C9.42217 -0.0531878 9.587 0.0557584 9.5646 0.207872L9.4767 0.804552C9.45612 0.946414 9.61877 1.04135 9.73256 0.953966L10.8898 0.0652943C11.0134 -0.0292278 11.1912 0.06617 11.1808 0.221544L11.1134 1.23424C11.1052 1.35849 11.1683 1.47645 11.2736 1.54381C13.3379 2.86506 13.9644 5.08507 14.5021 8.11608C14.5302 8.27431 14.6658 8.39045 14.8263 8.39049H20.2843C20.7596 8.39059 21.276 8.67581 21.7824 9.12682C22.2892 9.57833 22.7886 10.1971 23.2277 10.8671C23.6669 11.5371 24.0471 12.2597 24.3175 12.9169C24.5877 13.5736 24.7492 14.1672 24.7492 14.5809C24.7491 15.3511 24.5303 15.7315 24.2951 15.9169C24.0609 16.1011 23.8122 16.0905 23.7521 16.0848C23.7435 16.084 23.7349 16.0839 23.7267 16.0838H19.6798C19.6052 16.0838 19.5497 16.0181 19.5255 15.9452C19.5014 15.8721 19.5055 15.7841 19.5587 15.7333C19.9361 15.3728 20.4523 14.6774 20.6574 13.4608C20.7423 12.9568 20.6679 12.5647 20.508 12.2938C20.3479 12.023 20.1013 11.8725 19.8419 11.8495C19.3244 11.8039 18.7441 12.2675 18.6857 13.3241C18.582 15.2001 18.662 19.0292 18.6818 19.8856C18.6838 19.9873 18.6015 20.0682 18.5001 20.0682H15.7453C15.6453 20.0682 15.5638 19.9874 15.5636 19.8876V15.1991C15.5636 15.111 15.4925 15.0392 15.4044 15.0389H14.7111C14.6229 15.0391 14.552 15.1092 14.5519 15.1971V19.8876C14.5518 19.9875 14.4702 20.0682 14.3703 20.0682H11.0949C10.9804 20.068 10.8951 19.9626 10.9181 19.8505L11.8673 15.2313C11.8877 15.1323 11.812 15.0393 11.7111 15.0389H9.03237C8.9441 15.0389 8.87221 15.1108 8.87221 15.1991V15.9422C8.87233 16.0144 8.92078 16.0777 8.99038 16.0965L10.2082 16.4227C10.2872 16.444 10.3428 16.5157 10.3429 16.5975V18.5184C10.3429 18.6184 10.2612 18.7 10.1613 18.7001H6.49624C6.39623 18.7001 6.31465 18.6184 6.3146 18.5184V15.6229C6.3146 15.4968 6.14303 15.4594 6.09096 15.5741L4.15639 19.8612C4.09956 19.9871 3.97418 20.0681 3.83608 20.0682H0.180807C0.0451768 20.0679 -0.0419036 19.924 0.0206503 19.8036L7.2521 5.88561C7.30736 5.77924 7.23033 5.65229 7.11049 5.65221H4.70131C4.61168 5.65221 4.53739 5.58666 4.5226 5.50182L4.51967 5.46471L4.6476 1.60729C4.65089 1.50973 4.73066 1.43256 4.82827 1.43248H6.95913C6.98855 1.43246 7.01802 1.42441 7.04311 1.40904L9.29116 0.0272083ZM8.23256 2.33776C8.04454 2.33796 7.89192 2.49054 7.89174 2.67858C7.89174 2.86676 8.04443 3.01919 8.23256 3.0194C8.42088 3.0194 8.57436 2.86689 8.57436 2.67858C8.57419 2.49041 8.42077 2.33776 8.23256 2.33776Z";

const ZS = 0.2;
const RF = 0.85;
const PF = 24;
const DEFAULT_CFG = {
  size: 0.8,
  spacing: 7,
  line: 1.5,
  lens: 150,
  cell: 14,
  wind: 24,
  seed: 12,
  gallop: 500,
  crop: 17,
};

const gn = (e, t) => Math.sin(TWO_PI * (e - t));
const uF = (e, t) => Math.max(0, Math.cos(TWO_PI * (e - t)));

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

function buildMask(striped) {
  const rig = striped ? TK : AU;
  const mark = new Path2D(JT);
  const bodyMask = new Path2D();
  bodyMask.rect(-10, -10, 50, 50);
  const clips = {};

  for (const [key, val] of Object.entries(rig)) {
    const path = new Path2D();
    const tokens = val.clip.trim().split(/\s+/);
    for (let i = 0; i < tokens.length; i += 1) {
      const [px, py] = tokens[i].split(",").map(Number);
      if (i === 0) {
        path.moveTo(px, py);
        bodyMask.moveTo(px, py);
      } else {
        path.lineTo(px, py);
        bodyMask.lineTo(px, py);
      }
    }
    path.closePath();
    bodyMask.closePath();
    clips[key] = path;
  }

  return { mark, body: bodyMask, clips, rig };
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
    const {
      pivot: [dx, dy],
      disc: r,
    } = rig[key];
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

function vt(e, t, n) {
  let s = (Math.imul(e, 374761393) + Math.imul(t, 668265263) + Math.imul(n, 982451653)) | 0;
  s = Math.imul(s ^ (s >>> 13), 1274126177);
  return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
}

function _s(e, t, n) {
  const s = Math.floor(e);
  const o = Math.floor(t);
  const i = e - s;
  const r = t - o;
  const a = i * i * (3 - 2 * i);
  const l = r * r * (3 - 2 * r);
  const u = vt(s, o, n) + (vt(s + 1, o, n) - vt(s, o, n)) * a;
  const c = vt(s, o + 1, n) + (vt(s + 1, o + 1, n) - vt(s, o + 1, n)) * a;
  return u + (c - u) * l;
}

const hr = (e, t, n) =>
  0.6 * _s(e, t, n) + 0.3 * _s(e * 2, t * 2, n + 1) + 0.1 * _s(e * 4, t * 4, n + 2);

const BL = [0.42, 0.49, 0.55, 0.61];
const tB = (e, t = BL) => t.filter((n) => e >= n).length;

function nB(e = 0.5) {
  if (e === 0.5) return BL;
  const t = e * 2;
  const [n, s, o, i] = BL;
  const r = [(n + s) / 2 - ((s - n) * t) / 2, (n + s) / 2 + ((s - n) * t) / 2];
  const a = [(o + i) / 2 - ((i - o) * t) / 2, (o + i) / 2 + ((i - o) * t) / 2];
  if (r[1] <= a[0]) return [...r, ...a];
  const l = (r[1] + a[0]) / 2;
  return [r[0], l, l, a[1]];
}

function buildSkyCells({ width, height, cell, seed, shift = 0 }) {
  const c = 2.4 / Math.max(width, 1);
  const d = nB(0.35);
  const p = (0.5 - 0.5) * 0.25;
  const cells = [];

  for (let y = 0; y < height; y += cell) {
    for (let x = 0; x < width; x += cell) {
      const rw = Math.min(cell, width - x);
      const rh = Math.min(cell, height - y);
      const cx = x + rw / 2;
      const cy = y + rh / 2;
      const sx = cx + shift;
      const sy = cy;
      const coarse = _s(sx * c * 1.3, sy * c * 1.3, seed + 7) > 0.6;
      const step = cell * 3;
      const nx = coarse ? Math.floor(sx / step) * step + step / 2 : sx;
      const ny = coarse ? Math.floor(sy / step) * step + step / 2 : sy;
      const tone = tB(hr(nx * c, ny * c * 2.2, seed) - p, d);
      cells.push({ x, y, w: rw, h: rh, tone });
    }
  }
  return cells;
}

const patternCache = new WeakMap();
function xs(ctx, c1, c2, size) {
  let map = patternCache.get(ctx);
  if (!map) {
    map = new Map();
    patternCache.set(ctx, map);
  }
  const key = `${c1}|${c2}|${size}`;
  const existing = map.get(key);
  if (existing) return existing;

  const tile = document.createElement("canvas");
  tile.width = tile.height = size * 2;
  const tctx = tile.getContext("2d");
  tctx.fillStyle = c1;
  tctx.fillRect(0, 0, size * 2, size * 2);
  tctx.fillStyle = c2;
  tctx.fillRect(0, 0, size, size);
  tctx.fillRect(size, size, size, size);

  const pat = ctx.createPattern(tile, "repeat");
  if (map.size >= 32) map.clear();
  map.set(key, pat);
  return pat;
}

let maskBuffer = null;
function getMaskBuffer(w, h) {
  if (!maskBuffer) {
    maskBuffer = document.createElement("canvas");
  }
  if (maskBuffer.width !== w || maskBuffer.height !== h) {
    maskBuffer.width = w;
    maskBuffer.height = h;
  }
  return maskBuffer;
}

function fF(ctx, dpr, { box, spacing, line, progress, lens, sky, colours, draw }) {
  const scale = box.w / 25;
  const height = box.w * (21 / 25);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (progress <= 0) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.save();

  const pad = draw ? ZS : 0;
  const rect = {
    x: box.x - box.w * pad,
    y: box.y - height * pad,
    w: box.w * (1 + 2 * pad),
    h: height * (1 + 2 * pad),
  };
  const clipTop = rect.y + rect.h * (1 - progress);

  ctx.beginPath();
  ctx.rect(rect.x, clipTop, rect.w, rect.y + rect.h - clipTop);
  ctx.clip();

  ctx.strokeStyle = colours.hatch;
  ctx.lineWidth = line;
  ctx.beginPath();
  for (let m = rect.x - rect.h; m < rect.x + rect.w; m += spacing) {
    ctx.moveTo(m, rect.y + rect.h);
    ctx.lineTo(m + rect.h, rect.y);
  }
  ctx.stroke();

  if (lens && lens.r > 0) {
    const patSize = Math.max(1, Math.round((sky[0]?.w ?? 14) / 7));
    const tones = [
      colours.deep,
      xs(ctx, colours.deep, colours.mid, patSize),
      colours.mid,
      xs(ctx, colours.mid, colours.pale, patSize),
      colours.pale,
    ];
    for (const cell of sky) {
      if (Math.hypot(cell.x + cell.w / 2 - lens.x, cell.y + cell.h / 2 - lens.y) <= lens.r) {
        ctx.fillStyle = tones[cell.tone];
        ctx.fillRect(cell.x, cell.y, cell.w + 0.5, cell.h + 0.5);
      }
    }
  }

  ctx.restore();

  if (draw) {
    const buf = getMaskBuffer(ctx.canvas.width, ctx.canvas.height);
    const bctx = buf.getContext("2d");
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.clearRect(0, 0, buf.width, buf.height);
    bctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * box.x, dpr * box.y);
    draw(bctx);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(buf, 0, 0);
    ctx.restore();
  }
}

function getPageMargin(width) {
  return Math.max(20, Math.min(88, width * 0.061));
}

function getPageGutter(width) {
  return Math.max(getPageMargin(width), (width - 1264) / 2);
}

export default function HorseStripedCanvas({
  deep = "#00AAFF",
  mid = "#77CCFF",
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const footerEl = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !footerEl || !ctx) return undefined;

    const wordsEl = footerEl.querySelector(".site-footer-words");
    const { size, spacing, line, lens, cell, wind, seed, gallop, crop } = DEFAULT_CFG;

    const readColours = () => {
      const cs = getComputedStyle(canvas);
      const getVar = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
      return {
        hatch: getVar("--hatch", deep),
        deep: getVar("--sky-deep", deep),
        mid: getVar("--sky-mid", mid),
        pale: getVar("--sky-pale", "#FFFFFF"),
      };
    };

    let colours = readColours();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gait = { phase: RF, stride: 1 };
    const startTime = performance.now();

    let intersecting = false;
    let pointer = null;
    let curRadius = 0;
    let targetRadius = 0;
    let lastFrameTime = 0;
    let lastDrawTime = -Infinity;
    let rafId = 0;
    let dirty = false;

    let geo = null;

    const measure = () => {
      const b = footerEl.clientWidth;
      const m = footerEl.clientHeight;
      const band = wordsEl?.offsetHeight ?? 0;
      if (!b || !m) {
        geo = null;
        return;
      }

      const x = b >= 1200 ? size : b >= 810 ? size * 1.2 : size * 1.9;
      const y = b >= 810 ? 40 : 16;
      const maxInnerW = Math.min(b - 2 * getPageMargin(b), 1264);
      const P = Math.max(0, Math.min(b * x, maxInnerW, ((m - band - y) * 25) / (crop + 1)));
      if (!P) {
        geo = null;
        return;
      }

      const E = {
        x: b >= 810 ? (b - P) / 2 : getPageGutter(b),
        y: m - (P * crop) / 25,
        w: P,
      };

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const S = E.w * (21 / 25);
      const A = Math.max(0, Math.floor(E.x - E.w * ZS));
      const C = Math.max(0, Math.floor(E.y - S * ZS));
      const F = Math.min(b, Math.ceil(E.x + E.w * (1 + ZS)));
      const N = Math.min(m, Math.ceil(E.y + S * (1 + ZS)));

      Object.assign(canvas.style, {
        left: `${A}px`,
        top: `${C}px`,
        width: `${F - A}px`,
        height: `${N - C}px`,
      });
      canvas.width = Math.round((F - A) * dpr);
      canvas.height = Math.round((N - C) * dpr);

      geo = {
        dpr,
        E,
        S,
        A,
        C,
        O: { x: E.x - A, y: E.y - C, w: E.w },
        hoverBandTop: Math.max(E.y - lens, band),
        windSpeed: E.w / Math.max(wind, 1),
      };
    };

    const drawRig = (mctx) => nk(mctx, ek(gait), true);

    const renderFrame = (now) => {
      if (!geo) return;
      lastDrawTime = now;
      const { dpr, E, S, A, C, O, windSpeed } = geo;
      const sky =
        pointer && curRadius > 0
          ? buildSkyCells({
              width: E.w,
              height: S,
              cell,
              seed,
              shift: reduced ? 0 : ((now - startTime) / 1000) * windSpeed,
            }).map((c) => ({ ...c, x: c.x + O.x, y: c.y + O.y }))
          : [];

      fF(ctx, dpr, {
        box: O,
        spacing,
        line,
        progress: 1,
        lens: pointer ? { x: pointer.x - A, y: pointer.y - C, r: curRadius } : null,
        sky,
        colours,
        draw: drawRig,
      });
    };

    const tick = (now) => {
      rafId = 0;
      if (!geo) measure();

      const dt = lastFrameTime ? now - lastFrameTime : 16;
      lastFrameTime = now;

      const lensChanging = curRadius !== targetRadius;
      const speed = targetRadius > curRadius ? lens / 120 : lens / 90;
      curRadius = reduced
        ? targetRadius
        : targetRadius > curRadius
          ? Math.min(targetRadius, curRadius + speed * dt)
          : Math.max(targetRadius, curRadius - speed * dt);

      if (curRadius === 0 && targetRadius === 0) {
        pointer = null;
      }

      const lensActive = !reduced && curRadius > 0;
      const galloping = !reduced && intersecting;

      if (galloping) {
        gait.phase = (gait.phase + dt / gallop) % 1;
      }

      if (lensChanging || dirty || now - lastDrawTime >= 1000 / PF) {
        renderFrame(now);
      }
      dirty = false;

      if (curRadius !== targetRadius || lensActive || galloping) {
        rafId = requestAnimationFrame(tick);
      } else {
        lastFrameTime = 0;
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    measure();
    renderFrame(performance.now());

    const ro = new ResizeObserver(() => {
      measure();
      renderFrame(performance.now());
    });
    ro.observe(footerEl);
    if (wordsEl) ro.observe(wordsEl);
    document.fonts?.ready
      .then(() => {
        measure();
        renderFrame(performance.now());
      })
      .catch(() => {});

    const io = new IntersectionObserver(([entry]) => {
      intersecting = Boolean(entry?.isIntersecting);
      if (intersecting) {
        if (!geo) measure();
        schedule();
      }
    });
    io.observe(footerEl);

    const mo = new MutationObserver(() => {
      colours = readColours();
      renderFrame(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-ink"] });

    const getLocalPointer = (e) => {
      const rect = footerEl.getBoundingClientRect();
      const scaleX = rect.width / (footerEl.offsetWidth || rect.width || 1) || 1;
      return {
        x: (e.clientX - rect.left) / scaleX,
        y: (e.clientY - rect.top) / scaleX,
      };
    };

    const updatePointer = (e) => {
      if (!geo) measure();
      if (!geo) return;
      const pt = getLocalPointer(e);
      targetRadius = pt.y > geo.hoverBandTop ? lens : 0;
      if (targetRadius === 0 && curRadius === 0) {
        pointer = null;
        return;
      }
      pointer = pt;
      dirty = true;
      schedule();
    };

    const onPointerMove = (e) => {
      if (e.pointerType !== "touch") updatePointer(e);
    };

    const onPointerLeave = (e) => {
      if (e.pointerType !== "touch") {
        targetRadius = 0;
        if (curRadius === 0) {
          pointer = null;
        } else {
          schedule();
        }
      }
    };

    const onPointerUp = (e) => {
      if (e.pointerType !== "touch" || e.target.closest?.("a")) return;
      if (targetRadius > 0) {
        targetRadius = 0;
        schedule();
      } else {
        updatePointer(e);
      }
    };

    footerEl.addEventListener("pointermove", onPointerMove);
    footerEl.addEventListener("pointerleave", onPointerLeave);
    footerEl.addEventListener("pointerup", onPointerUp);

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      footerEl.removeEventListener("pointermove", onPointerMove);
      footerEl.removeEventListener("pointerleave", onPointerLeave);
      footerEl.removeEventListener("pointerup", onPointerUp);
    };
  }, [deep, mid]);

  return (
    <canvas
      ref={canvasRef}
      className="site-footer-horse"
      aria-hidden="true"
    />
  );
}
