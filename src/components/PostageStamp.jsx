import { useEffect, useRef } from "react";
import { NOTE_PALETTES } from "../data/notes";
import { fillDitherCell, hashString, mulberry32 } from "../utils/sky";

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function drawProceduralStamp(ctx, size, slug, palette) {
  ctx.fillStyle = palette.pale;
  ctx.fillRect(0, 0, size, size);

  const cols = 28;
  const cell = size / cols;
  const rand = mulberry32(hashString(slug));
  const seed = rand() * 50;

  for (let y = 0; y < cols; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const nx = x / cols;
      const ny = y / cols;
      const ridge = 0.42 + Math.sin(nx * 4.5 + seed) * 0.1 + Math.cos(nx * 9.2) * 0.04;
      let tone = 0;
      if (ny < ridge * 0.72) {
        const skyVal = Math.sin(nx * 5 + ny * 4 + seed) * 0.5 + 0.5;
        tone = skyVal > 0.66 ? 4 : skyVal > 0.42 ? 3 : 2;
      } else if (ny < ridge) {
        tone = 1;
      } else if (ny > ridge + 0.14 && ny < ridge + 0.24 && Math.abs(nx - 0.55) < 0.22) {
        tone = 4;
      } else if (rand() > 0.76) {
        tone = 1;
      }

      if (tone > 0) {
        fillDitherCell(
          ctx,
          Math.floor(x * cell),
          Math.floor(y * cell),
          Math.ceil(cell),
          tone,
          palette.deep,
          palette.mid,
          palette.pale
        );
      }
    }
  }
}

function drawHalftoneImage(ctx, size, img, palette) {
  const cols = 42;
  const cell = size / cols;

  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = cols;
  sampleCanvas.height = cols;
  const sctx = sampleCanvas.getContext("2d");
  if (!sctx) return;

  // Center-crop square sample
  const srcMin = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const sx = Math.floor(((img.naturalWidth || img.width) - srcMin) / 2);
  const sy = Math.floor(((img.naturalHeight || img.height) - srcMin) / 2);
  sctx.drawImage(img, sx, sy, srcMin, srcMin, 0, 0, cols, cols);

  const pixels = sctx.getImageData(0, 0, cols, cols).data;
  ctx.fillStyle = palette.pale;
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < cols; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const idx = (y * cols + x) * 4;
      const lum = (0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2]) / 255;
      const bayer = (BAYER_4X4[y & 3][x & 3] / 16 - 0.5) * 0.12;
      const adjusted = Math.max(0, Math.min(1, lum + bayer));

      let tone = 0;
      if (adjusted < 0.28) tone = 4;
      else if (adjusted < 0.47) tone = 3;
      else if (adjusted < 0.65) tone = 2;
      else if (adjusted < 0.83) tone = 1;

      if (tone > 0) {
        fillDitherCell(
          ctx,
          Math.floor(x * cell),
          Math.floor(y * cell),
          Math.ceil(cell),
          tone,
          palette.deep,
          palette.mid,
          palette.pale
        );
      }
    }
  }
}

export default function PostageStamp({ note, large = false }) {
  const canvasRef = useRef(null);
  const palette = NOTE_PALETTES[note.color] || NOTE_PALETTES.blue;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.round((large ? 280 : 256) * dpr);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    drawProceduralStamp(ctx, size, note.slug, palette);

    if (!note.stampImage) return undefined;

    let active = true;
    const img = new Image();
    img.onload = () => {
      if (active) {
        drawHalftoneImage(ctx, size, img, palette);
      }
    };
    img.src = note.stampImage;

    return () => {
      active = false;
    };
  }, [note.slug, note.stampImage, palette, large]);

  return (
    <span
      className={`stamp-card${large ? " large" : ""}`}
      style={{ "--stamp-deep": palette.deep }}
    >
      <span className="stamp-art">
        <canvas ref={canvasRef} className="stamp-canvas" aria-hidden="true" />
      </span>
      <span className="stamp-meta">
        <span className="stamp-info">
          <span className="stamp-date">{note.shortDate}</span>
          <span className="stamp-title">{note.stampTitle}</span>
        </span>
        <span className="stamp-num">{note.number}</span>
      </span>
    </span>
  );
}
