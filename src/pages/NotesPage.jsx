import { useState } from "react";
import PostageStamp from "../components/PostageStamp";
import { TASTE_NOTES } from "../data/notes";
import Footer from "../sections/Footer";
import "../styles/notes.css";

const KINDS = ["All", "Culture", "Wayfinding", "Interaction"];

export default function NotesPage({ onNavigate, inkConfig }) {
  const [kind, setKind] = useState("All");

  const visibleNotes =
    kind === "All"
      ? TASTE_NOTES
      : TASTE_NOTES.filter((n) => n.kind === kind);

  const countFor = (k) =>
    k === "All"
      ? TASTE_NOTES.length
      : TASTE_NOTES.filter((n) => n.kind === k).length;

  const handleRandom = () => {
    const pool = visibleNotes.length ? visibleNotes : TASTE_NOTES;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    onNavigate?.(`/notes/${pick.slug}`);
  };

  return (
    <>
      <main className="notes-page">
        <div className="notes-toolbar">
          <div
            className="notes-filters"
            role="radiogroup"
            aria-label="Kinds of note"
          >
            {KINDS.map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                className="notes-filter-btn"
                aria-checked={kind === k}
                onClick={() => setKind(k)}
              >
                {k} {countFor(k)}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="notes-random-btn"
            onClick={handleRandom}
          >
            Take me there
          </button>
        </div>

        <ul className="notes-grid">
          {visibleNotes.map((note) => (
            <li key={note.slug}>
              <a
                href={`/notes/${note.slug}`}
                className="notes-grid-link"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate(`/notes/${note.slug}`);
                  }
                }}
              >
                <PostageStamp note={note} />
                <span className="notes-grid-title">{note.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </main>
      <Footer onNavigate={onNavigate} inkConfig={inkConfig} />
    </>
  );
}
