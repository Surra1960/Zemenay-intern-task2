import { useEffect, useRef, useState } from "react";
import { COMMUNITY_ITEMS } from "../data/community";

export default function CommunityRing({ onSelectItem }) {
  const stageRef = useRef(null);
  const [angle, setAngle] = useState(0);
  const animRef = useRef({
    angle: 0,
    velocity: 0.0038,
    dragging: false,
    lastX: 0,
    movedDist: 0,
  });

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;

    const tick = () => {
      const s = animRef.current;
      if (!s.dragging) {
        s.angle += s.velocity;
        // Gently decay drag inertia back toward smooth orbital drift
        const idle = reducedMotion ? 0 : 0.0038;
        s.velocity = s.velocity * 0.94 + idle * 0.06;
      }
      setAngle(s.angle);
      rafId = window.requestAnimationFrame(tick);
    };

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e) => {
    const s = animRef.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.movedDist = 0;
    s.velocity = 0;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const s = animRef.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    s.lastX = e.clientX;
    s.movedDist += Math.abs(dx);
    const delta = dx * 0.0045;
    s.angle += delta;
    s.velocity = delta;
    setAngle(s.angle);
  };

  const handlePointerUp = () => {
    animRef.current.dragging = false;
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      animRef.current.velocity = 0.032;
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      animRef.current.velocity = -0.032;
    }
  };

  const total = COMMUNITY_ITEMS.length;

  return (
    <div
      ref={stageRef}
      className="community-stage"
      tabIndex={0}
      role="region"
      aria-label="Community photos ring. Drag or use arrow keys to rotate."
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
    >
      {COMMUNITY_ITEMS.map((item, idx) => {
        const theta = (idx / total) * Math.PI * 2 + angle;
        const sin = Math.sin(theta);
        const cos = Math.cos(theta);
        // Cylindrical ring projection: front items orbit cleanly in front, rear items softly recede behind text
        const depth = (cos + 1) / 2; // 0 (back) .. 1 (front)
        const radiusX = 540;
        const tx = sin * radiusX;
        const ty = cos * 155 + 68 + Math.sin(theta * 2) * 26;
        const scale = 0.56 + depth * 0.44;
        const opacity = 0.28 + depth * 0.72;
        const blurPx = depth < 0.42 ? (0.42 - depth) * 4 : 0;
        const zIndex = cos >= 0 ? Math.round(21 + depth * 20) : Math.round(depth * 18);
        const cardH = Math.round(176 * item.aspect);

        return (
          <button
            key={item.id}
            type="button"
            className="community-card"
            aria-label={item.caption}
            style={{
              height: `${cardH}px`,
              zIndex,
              opacity,
              filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
              transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
            }}
            onClick={() => {
              if (animRef.current.movedDist < 6) {
                onSelectItem?.(item);
              }
            }}
          >
            {item.image ? (
              <img src={item.image} alt={item.caption} draggable={false} />
            ) : (
              <div
                className="community-card-art"
                style={{
                  background: `linear-gradient(155deg, ${item.palette[0]}, ${item.palette[1]})`,
                }}
              >
                <span className="community-card-loc">{item.location}</span>
                <span className="community-card-cap">{item.caption}</span>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
