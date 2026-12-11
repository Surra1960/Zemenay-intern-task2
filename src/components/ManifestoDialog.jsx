import { useEffect, useRef } from "react";
import { MANIFESTO_CONTENT } from "../data/values";
import { drawModalSkyCanvas } from "../utils/sky";
import "../styles/manifesto-dialog.css";

export default function ManifestoDialog({ isOpen, onClose, inkConfig }) {
  const skyRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const render = () => {
      drawModalSkyCanvas(skyRef.current, {
        seed: 204,
        deep: inkConfig.deep,
        mid: inkConfig.mid,
        pale: "#FFFFFF",
        band: "border",
      });
    };
    render();
    window.addEventListener("resize", render);
    return () => window.removeEventListener("resize", render);
  }, [isOpen, inkConfig]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="manifesto-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manifesto-title"
    >
      <canvas ref={skyRef} className="manifesto-sky" aria-hidden="true" />
      <button
        type="button"
        className="manifesto-close"
        aria-label="Close the manifesto"
        onClick={onClose}
      >
        ×
      </button>

      <article className="manifesto-card">
        <h2 id="manifesto-title">{MANIFESTO_CONTENT.title}</h2>
        {MANIFESTO_CONTENT.paragraphs.map((text) => (
          <p key={text.slice(0, 24)}>{text}</p>
        ))}

        <div className="manifesto-dot-mark" aria-hidden="true" />
        <p className="manifesto-cut">{MANIFESTO_CONTENT.cutTitle}</p>

        {MANIFESTO_CONTENT.closingParagraphs.map((text) => (
          <p key={text.slice(0, 24)}>{text}</p>
        ))}

        <blockquote className="manifesto-quote">
          {MANIFESTO_CONTENT.quote}
          <cite>— {MANIFESTO_CONTENT.quoteAuthor}</cite>
        </blockquote>
      </article>
    </div>
  );
}
