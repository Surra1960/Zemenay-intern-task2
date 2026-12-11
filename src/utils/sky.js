export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Generates an ordered 48x48 dithered PNG data URL for CSS `--seed`
 * (used on `.word > .mark` in the Hero headline).
 */
export function createSeedPatternDataUrl(deep = "#00aaff", mid = "#77ccff", pale = "#ffffff") {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = 48;
  canvas.height = 48;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const rand = mulberry32(12);
  const cell = 6;
  const cols = 48 / cell;
  for (let y = 0; y < cols; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const r = rand();
      const tone = r > 0.72 ? 4 : r > 0.48 ? 3 : r > 0.25 ? 2 : 1;
      fillDitherCell(ctx, x * cell, y * cell, cell, tone, deep, mid, pale);
    }
  }
  return canvas.toDataURL("image/png");
}

/**
 * Draws a single square cell using one of 5 dithered tones (0..4):
 * 4 = solid deep, 3 = deep/mid checkerboard, 2 = solid mid, 1 = mid/pale checkerboard, 0 = pale
 */
export function fillDitherCell(ctx, px, py, size, tone, deep, mid, pale) {
  if (tone <= 0) return;
  if (tone >= 4) {
    ctx.fillStyle = deep;
    ctx.fillRect(px, py, size, size);
    return;
  }
  if (tone === 2) {
    ctx.fillStyle = mid;
    ctx.fillRect(px, py, size, size);
    return;
  }

  const primary = tone === 3 ? deep : mid;
  const secondary = tone === 3 ? mid : pale;
  const step = Math.max(2, Math.round(size / 6));

  if (secondary !== "transparent" && secondary !== pale) {
    ctx.fillStyle = secondary;
    ctx.fillRect(px, py, size, size);
  } else if (tone === 3) {
    ctx.fillStyle = mid;
    ctx.fillRect(px, py, size, size);
  }

  ctx.fillStyle = primary;
  for (let dy = 0; dy < size; dy += step) {
    for (let dx = 0; dx < size; dx += step) {
      if (((dx / step + dy / step) & 1) === 0) {
        ctx.fillRect(px + dx, py + dy, Math.min(step, size - dx), Math.min(step, size - dy));
      }
    }
  }
}

/**
 * Value-noise field for organic clustered clouds.
 */
function sampleSkyField(nx, ny, timeOffset, seed) {
  const sx = nx + timeOffset;
  const v1 = Math.sin(sx * 4.3 + seed * 0.7) * Math.cos(ny * 3.9 - seed * 0.4);
  const v2 = Math.sin(sx * 9.1 - ny * 6.7 + seed * 1.3) * 0.5;
  const v3 = Math.cos(sx * 15.7 + ny * 12.1) * 0.25;
  return (v1 + v2 + v3 + 1.75) / 3.5;
}

/**
 * Generates a deterministic grid of tone levels (0..4) for a WxH matrix.
 */
export function generateSkyGrid(cols, rows, seedNum = 12) {
  const rand = mulberry32(seedNum);
  const seed = rand() * 100;
  const grid = new Uint8Array(cols * rows);
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const f = sampleSkyField(x / Math.max(1, cols), y / Math.max(1, rows), 0, seed);
      const jitter = (rand() - 0.5) * 0.18;
      const val = f + jitter;
      let tone = 0;
      if (val > 0.68) tone = 4;
      else if (val > 0.56) tone = 3;
      else if (val > 0.44) tone = 2;
      else if (val > 0.32) tone = 1;
      grid[y * cols + x] = tone;
    }
  }
  return grid;
}

/**
 * Renders the 16x16 sky canvas inside TicketCard (`canvas.sky`).
 */
export function drawTicketSkyCanvas(canvas, { number = 1, ink = "blue", deep = "#00AAFF", mid = "#77CCFF", pale = "#FFFFFF" }) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const cssW = rect.width || 320;
  const cssH = rect.height || 320;
  const zoom = 2;
  const targetW = Math.round(cssW * zoom * dpr);
  const targetH = Math.round(cssH * zoom * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = pale;
  ctx.fillRect(0, 0, targetW, targetH);

  const cols = 16;
  const rows = 16;
  const cellW = targetW / cols;
  const cellH = targetH / rows;
  const grid = generateSkyGrid(cols, rows, hashString(`${number}-${ink}`));

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const tone = grid[y * cols + x];
      if (tone > 0) {
        fillDitherCell(
          ctx,
          Math.floor(x * cellW),
          Math.floor(y * cellH),
          Math.ceil(Math.max(cellW, cellH)),
          tone,
          deep,
          mid,
          pale
        );
      }
    }
  }
}

/**
 * Draws the full-bleed decorative sky canvas used in modals (PassModal, NoteModal, ManifestoDialog)
 * and mobile menu icons.
 */
export function drawModalSkyCanvas(canvas, { seed = 42, deep = "#00AAFF", mid = "#77CCFF", pale = "#FFFFFF", band = "border" } = {}) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round((rect.width || window.innerWidth) * dpr));
  const h = Math.max(1, Math.round((rect.height || window.innerHeight) * dpr));

  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = pale;
  ctx.fillRect(0, 0, w, h);

  const cell = Math.max(8, Math.round(22 * dpr));
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const rand = mulberry32(seed);
  const s = rand() * 100;

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const nx = x / Math.max(1, cols);
      const ny = y / Math.max(1, rows);
      const field = sampleSkyField(nx, ny, 0, s);

      let mask = 1;
      if (band === "border") {
        const edgeY = Math.min(ny, 1 - ny);
        const edgeX = Math.min(nx, 1 - nx);
        const edge = Math.min(edgeY * 1.4, edgeX * 2.2);
        mask = Math.max(0, 1 - edge * 3.1);
      }

      const density = field * 0.65 + mask * 0.55;
      let tone = 0;
      if (density > 0.86) tone = 4;
      else if (density > 0.72) tone = 3;
      else if (density > 0.58) tone = 2;
      else if (density > 0.45) tone = 1;

      if (tone > 0) {
        fillDitherCell(ctx, x * cell, y * cell, cell, tone, deep, mid, pale);
      }
    }
  }
}

/**
 * Draws the dithered cube mouth shadow (`canvas.shade`) when peeking or printing the mini ticket.
 */
export function drawMouthShadeCanvas(canvas, widthPx, heightPx, roofColor) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(widthPx * dpr));
  const h = Math.max(1, Math.round(heightPx * dpr));

  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = roofColor;
  const halfH = Math.ceil(h / 2);
  const step = Math.max(1, Math.round(dpr));

  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const ix = Math.floor(x / step);
      const iy = Math.floor(y / step);
      const drawPixel = y < halfH ? (ix % 2 === 0 || iy % 2 === 0) : ((ix + iy) & 1) === 0;
      if (drawPixel) {
        ctx.fillRect(x, y, step, step);
      }
    }
  }
}
