import { useEffect, useRef } from "react";

/**
 * Renders the large diagonally-striped blue horse silhouette at the bottom of the Footer.
 * Re-renders automatically when the active ink theme (`deep`) changes.
 */
export default function HorseStripedCanvas({ deep = "#00AAFF" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 720;
      const cssH = canvas.clientHeight || 420;
      const w = Math.round(cssW * dpr);
      const h = Math.round(cssH * dpr);
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);

      ctx.save();
      // Scale a normalized 240x150 horse silhouette path to fill the canvas
      const scale = Math.min(w / 240, h / 150);
      const ox = (w - 240 * scale) / 2;
      const oy = h - 150 * scale;

      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      ctx.beginPath();
      // Geometric horse silhouette matching Andreas Kruszakin's mark (ears, blocky snout, neck, back, tail, legs)
      ctx.moveTo(46, 150);
      ctx.lineTo(74, 108);
      ctx.lineTo(66, 108);
      ctx.lineTo(66, 62);
      ctx.lineTo(54, 62);
      ctx.lineTo(54, 32);
      ctx.lineTo(72, 32);
      ctx.lineTo(82, 10);
      ctx.lineTo(86, 22);
      ctx.lineTo(94, 8);
      ctx.lineTo(98, 22);
      ctx.bezierCurveTo(118, 22, 128, 42, 128, 66);
      ctx.lineTo(158, 66);
      ctx.bezierCurveTo(186, 66, 198, 86, 198, 114);
      ctx.lineTo(180, 124);
      ctx.lineTo(164, 106);
      ctx.lineTo(148, 106);
      ctx.lineTo(156, 150);
      ctx.lineTo(132, 150);
      ctx.lineTo(124, 116);
      ctx.lineTo(106, 116);
      ctx.lineTo(102, 150);
      ctx.lineTo(78, 150);
      ctx.lineTo(84, 118);
      ctx.lineTo(72, 150);
      ctx.closePath();

      // White eye cutout using evenodd rule
      ctx.moveTo(74, 42);
      ctx.arc(71, 42, 3.2, 0, Math.PI * 2, true);

      ctx.clip("evenodd");

      // Diagonal 45-degree stripes inside clipped horse silhouette
      ctx.strokeStyle = deep;
      ctx.lineWidth = 1.65;
      for (let d = -180; d < 420; d += 3.8) {
        ctx.beginPath();
        ctx.moveTo(d, 160);
        ctx.lineTo(d + 170, -10);
        ctx.stroke();
      }

      ctx.restore();
    };

    render();
    window.addEventListener("resize", render);
    return () => window.removeEventListener("resize", render);
  }, [deep]);

  return (
    <canvas
      ref={canvasRef}
      className="site-footer-horse"
      aria-hidden="true"
    />
  );
}
