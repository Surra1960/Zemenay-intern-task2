import { fillDitherCell, hashString, mulberry32 } from "./sky";

/**
 * Generates a deterministic 8-character Pass ID like "8KEW-E7C6" from a visitor number.
 */
export function formatPassId(visitorNumber) {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const rand = mulberry32(hashString(`pass-id-${visitorNumber}`));
  let out = "";
  for (let i = 0; i < 8; i += 1) {
    if (i === 4) out += "-";
    out += alphabet[Math.floor(rand() * alphabet.length)];
  }
  return out;
}

/**
 * Draws the 24x3 pixelated barcode strip (`canvas.strip`) inside TicketCard.
 */
export function drawPassStripCanvas(
  canvas,
  { passId = "8KEW-E7C6", deep = "#00AAFF", mid = "#77CCFF", pale = "#FFFFFF" }
) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = 96;
  const cssH = 12;
  const zoom = 2;
  const w = Math.round(cssW * zoom * dpr);
  const h = Math.round(cssH * zoom * dpr);

  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);

  const cols = 24;
  const rows = 3;
  const cellW = w / cols;
  const cellH = h / rows;
  const rand = mulberry32(hashString(passId));

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const tone = Math.floor(rand() * 4); // 0..3
      if (tone > 0) {
        fillDitherCell(
          ctx,
          Math.floor(x * cellW),
          Math.floor(y * cellH),
          Math.ceil(Math.max(cellW, cellH)),
          tone + 1,
          deep,
          mid,
          pale
        );
      }
    }
  }
}

export function formatPassDate(isoDate) {
  const date = isoDate ? new Date(isoDate) : new Date();
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
