import { useRef, useState } from "react";
import { ExperimentVisual } from "../components/ExperimentTile";
import { EXPERIMENTS } from "../data/work";
import "../styles/play.css";

export default function PlayPage() {
  const [mode, setMode] = useState("mix");
  const [selected, setSelected] = useState(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, x: 0, y: 0, moved: 0 });

  const grouped = EXPERIMENTS.reduce((acc, item) => {
    if (!acc[item.kind]) acc[item.kind] = [];
    acc[item.kind].push(item);
    return acc;
  }, {});

  const handlePointerDown = (e) => {
    if (e.target.closest("button")) return;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY, moved: 0 };
  };

  const handlePointerMove = (e) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
    d.moved += Math.abs(dx) + Math.abs(dy);
    setOffset((prev) => ({
      x: Math.max(-160, Math.min(160, prev.x + dx)),
      y: Math.max(-120, Math.min(120, prev.y + dy)),
    }));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleKeyDown = (e) => {
    const step = 32;
    if (e.key === "ArrowLeft") setOffset((p) => ({ ...p, x: Math.min(160, p.x + step) }));
    if (e.key === "ArrowRight") setOffset((p) => ({ ...p, x: Math.max(-160, p.x - step) }));
    if (e.key === "ArrowUp") setOffset((p) => ({ ...p, y: Math.min(120, p.y + step) }));
    if (e.key === "ArrowDown") setOffset((p) => ({ ...p, y: Math.max(-120, p.y - step) }));
  };

  const renderTile = (exp) => (
    <li key={exp.slug} className="play-mix-item">
      <button
        type="button"
        className="play-mix-card"
        onClick={() => setSelected(exp)}
      >
        <div className="play-mix-thumb">
          <ExperimentVisual slug={exp.slug} kind={exp.kind} />
        </div>
        <div className="play-mix-meta">
          <span className="play-mix-title">{exp.title}</span>
          <span className="play-mix-kind">{exp.kind}</span>
        </div>
      </button>
    </li>
  );

  return (
    <main className="play-page">
      <div
        className="play-wall-stage"
        tabIndex={0}
        role="group"
        aria-label="Wall of work. Drag, scroll or use the arrow keys to move it, and choose a piece to open it."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <div
          className="play-wall-canvas"
          style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
        >
          {mode === "mix" ? (
            <ul className="play-mix-grid">{EXPERIMENTS.map(renderTile)}</ul>
          ) : (
            <div className="play-sort-groups">
              {Object.entries(grouped).map(([kind, items]) => (
                <section key={kind} className="play-sort-group">
                  <h2>{kind}</h2>
                  <ul className="play-mix-grid">{items.map(renderTile)}</ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>

      <nav className="play-layout-bar" aria-label="Layout">
        <button
          type="button"
          className="play-layout-btn"
          aria-pressed={mode === "mix"}
          onClick={() => {
            setMode("mix");
            setOffset({ x: 0, y: 0 });
          }}
        >
          Mix
        </button>
        <button
          type="button"
          className="play-layout-dot"
          aria-label="Sort the work by kind"
          onClick={() => setMode((m) => (m === "mix" ? "sort" : "mix"))}
        />
        <button
          type="button"
          className="play-layout-btn"
          aria-pressed={mode === "sort"}
          onClick={() => {
            setMode("sort");
            setOffset({ x: 0, y: 0 });
          }}
        >
          Sort
        </button>
      </nav>

      {selected && (
        <div
          className="exp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
        >
          <div className="exp-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="exp-modal-head">
              <div>
                <span className="study-chip">{selected.kind}</span>
                <h3>{selected.title}</h3>
              </div>
              <button
                type="button"
                className="exp-modal-close"
                aria-label="Close experiment"
                onClick={() => setSelected(null)}
              >
                ×
              </button>
            </div>
            <div className="exp-modal-media">
              <ExperimentVisual slug={selected.slug} kind={selected.kind} />
            </div>
            <p className="exp-modal-desc">{selected.description}</p>
          </div>
        </div>
      )}
    </main>
  );
}
