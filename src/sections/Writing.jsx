import { useState } from "react";
import { ArrowUpRightIcon } from "../components/Icons";
import NoteModal from "../components/NoteModal";
import PostageStamp from "../components/PostageStamp";
import { TASTE_NOTES } from "../data/notes";
import "../styles/writing.css";

export default function Writing({ onNavigate }) {
  const [selectedNote, setSelectedNote] = useState(null);
  const featuredNotes = TASTE_NOTES.filter((n) => n.featured);

  const handleMoreClick = (e) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate("/notes");
    }
  };

  return (
    <section id="writing" className="block screen writing" aria-label="Taste notes">
      <div className="writing-inner">
        <header className="writing-header">
          <h2>Taste notes</h2>
          <div className="writing-aside">
            <p>Writing on design, culture, and how I view the world.</p>
            <div className="writing-cta-group">
              <a
                href="/notes"
                className="writing-cta-pill"
                onClick={handleMoreClick}
              >
                More writing
              </a>
              <a
                href="/notes"
                className="writing-cta-circle"
                aria-label="More writing"
                onClick={handleMoreClick}
              >
                <ArrowUpRightIcon size={15} />
              </a>
            </div>
          </div>
        </header>

        <ul className="writing-row">
          {featuredNotes.map((note) => (
            <li key={note.slug}>
              <button
                type="button"
                className="writing-stamp-btn"
                aria-label={`Open the note: ${note.title}`}
                style={{ "--turn": note.turn }}
                onClick={() => setSelectedNote(note)}
              >
                <PostageStamp note={note} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <NoteModal
        note={selectedNote}
        onClose={() => setSelectedNote(null)}
        onNavigate={onNavigate}
      />
    </section>
  );
}
