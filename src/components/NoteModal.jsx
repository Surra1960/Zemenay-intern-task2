import { useEffect, useRef } from "react";
import { NOTE_PALETTES } from "../data/notes";
import { drawModalSkyCanvas } from "../utils/sky";
import { ArrowUpRightIcon } from "./Icons";
import PostageStamp from "./PostageStamp";
import "../styles/note-modal.css";

export default function NoteModal({ note, onClose, onNavigate }) {
  const skyRef = useRef(null);

  useEffect(() => {
    if (!note) return undefined;
    const palette = NOTE_PALETTES[note.color] || NOTE_PALETTES.blue;
    const render = () => {
      drawModalSkyCanvas(skyRef.current, {
        seed: Number(note.number) * 19,
        deep: palette.deep,
        mid: palette.mid,
        pale: "#FFFFFF",
        band: "border",
      });
    };
    render();
    window.addEventListener("resize", render);
    return () => window.removeEventListener("resize", render);
  }, [note]);

  useEffect(() => {
    if (!note) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [note, onClose]);

  if (!note) return null;

  const noteUrl = `/notes/${note.slug}`;

  const handleReadClick = (e) => {
    onClose();
    if (onNavigate) {
      e.preventDefault();
      onNavigate(noteUrl);
    }
  };

  return (
    <div
      className="note-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
    >
      <canvas ref={skyRef} className="note-modal-sky" aria-hidden="true" />
      <button
        type="button"
        className="note-modal-close"
        aria-label="Close the note"
        onClick={onClose}
      >
        ×
      </button>

      <div className="note-modal-content">
        <PostageStamp note={note} large />

        <div className="note-modal-card">
          <span className="note-modal-date">{note.date}</span>
          <h2 id="note-modal-title">{note.title}</h2>
          <p>{note.summary}</p>
          <div className="note-modal-cta">
            <a
              href={noteUrl}
              className="note-modal-pill"
              onClick={handleReadClick}
            >
              Read the note
            </a>
            <a
              href={noteUrl}
              className="note-modal-circle"
              aria-label={`Read the note: ${note.title}`}
              onClick={handleReadClick}
            >
              <ArrowUpRightIcon size={15} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
