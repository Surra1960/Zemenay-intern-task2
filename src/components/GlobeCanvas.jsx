import { useEffect, useRef } from "react";
import { fillDitherCell, mulberry32 } from "../utils/sky";

/**
 * Renders the circular dithered globe on a 2D canvas, reacting to scroll progress (0..1).
 */
export default function GlobeCanvas({ progress = 1, deep = "#00AAFF", mid = "#77CCFF" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round((rect.width || 640) * dpr));
    const h = Math.max(1, Math.round((rect.height || 640) * dpr));

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);

    const radius = Math.min(w, h) * 0.34;
    const cx = w * 0.5;
    const cy = h * 0.41;
    const cell = Math.max(8, Math.round((radius * 2) / 36));
    const cols = Math.ceil((radius * 2) / cell);
    const rand = mulberry32(404);

    // Subtle rotation offset driven by scroll progress
    const lonOffset = (1 - progress) * 1.4;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    // Sea background inside globe
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    for (let gy = 0; gy < cols; gy += 1) {
      for (let gx = 0; gx < cols; gx += 1) {
        const px = cx - radius + gx * cell;
        const py = cy - radius + gy * cell;
        const nx = (px + cell * 0.5 - cx) / radius;
        const ny = (py + cell * 0.5 - cy) / radius;
        if (nx * nx + ny * ny > 1) continue;

        // Spherical continent field approximation
        const lon = Math.atan2(nx, Math.sqrt(Math.max(0.01, 1 - nx * nx - ny * ny))) + lonOffset;
        const lat = ny * 1.4;
        const continent =
          Math.sin(lon * 2.4 + 0.6) * Math.cos(lat * 2.1 - 0.3) +
          Math.sin(lon * 4.8 - lat * 3.1) * 0.42 +
          (rand() - 0.5) * 0.14;

        let tone = 0;
        if (continent > 0.58) tone = 4;
        else if (continent > 0.34) tone = 3;
        else if (continent > 0.12) tone = 2;
        else if (continent > -0.05) tone = 1;

        if (tone > 0) {
          fillDitherCell(ctx, px, py, cell, tone, "#FFFFFF", mid, deep);
        }
      }
    }

    ctx.restore();
  }, [progress, deep, mid]);

  return <canvas ref={canvasRef} className="values-globe-canvas" aria-hidden="true" />;
}
