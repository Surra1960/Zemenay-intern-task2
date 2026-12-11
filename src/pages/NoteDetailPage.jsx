import PostageStamp from "../components/PostageStamp";
import { TASTE_NOTES } from "../data/notes";
import Footer from "../sections/Footer";
import "../styles/notes.css";

export default function NoteDetailPage({ slug, onNavigate, inkConfig }) {
  const note = TASTE_NOTES.find((n) => n.slug === slug) || TASTE_NOTES[0];

  return (
    <>
      <main className="note-detail-page">
        <article className="note-detail-article">
          <a
            href="/notes"
            className="note-detail-back"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate("/notes");
              }
            }}
          >
            ← All Taste Notes
          </a>

          <PostageStamp note={note} />
          <span className="note-modal-date">
            {note.date} · {note.kind}
          </span>
          <h1>{note.title}</h1>

          {note.body.map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
        </article>
      </main>
      <Footer onNavigate={onNavigate} inkConfig={inkConfig} />
    </>
  );
}
