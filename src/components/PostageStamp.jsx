import { useEffect, useRef } from "react";
import { NOTE_PALETTES } from "../data/notes";
import { fillDitherCell, hashString, mulberry32 } from "../utils/sky";

export default function PostageStamp({ note, large = false }) {
  const canvasRef = useRef(null);
  const palette = NOTE_PALETTES[note.color] || NOTE_PALETTES.blue;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.round((large ? 280 : 220) * dpr);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = palette.pale;
    ctx.fillRect(0, 0, size, size);

    const cols = 28;
    const cell = size / cols;
    const rand = mulberry32(hashString(note.slug));
    const seed = rand() * 50;

    for (let y = 0; y < cols; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const nx = x / cols;
        const ny = y / cols;
        // Horizon hill + sky cloud silhouette matching inspected stamps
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
  }, [note.slug, palette, large]);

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
