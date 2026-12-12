import { useEffect, useState } from "react";
import AskPanel from "../components/AskPanel";
import PostageStamp from "../components/PostageStamp";
import { TASTE_NOTES } from "../data/notes";
import Footer from "../sections/Footer";
import { fetchPathStats, recordNoteView, toggleHeart } from "../utils/api";
import "../styles/notes.css";

export default function NoteDetailPage({ slug, onNavigate, inkConfig }) {
  const index = TASTE_NOTES.findIndex((n) => n.slug === slug);
  const note = index >= 0 ? TASTE_NOTES[index] : TASTE_NOTES[0];
  const nextNote = TASTE_NOTES[(Math.max(0, index) + 1) % TASTE_NOTES.length];
  const heartKey = `notes/${note.slug}`;
  const localHeartKey = `hearted:${heartKey}`;

  const [liked, setLiked] = useState(() => {
    try {
      return localStorage.getItem(localHeartKey) === "1";
    } catch {
      return false;
    }
  });
  const [hearts, setHearts] = useState(1);
  const [views, setViews] = useState(88);

  useEffect(() => {
    let active = true;
    recordNoteView(note.slug)
      .then((res) => {
        if (!active || !res) return;
        if (typeof res.views === "number") setViews(res.views);
        if (typeof res.hearts === "number") setHearts(res.hearts);
      })
      .catch(() => {
        fetchPathStats(`/notes/${note.slug}`)
          .then((res) => {
            if (!active || !res) return;
            if (typeof res.views === "number") setViews(res.views);
            if (typeof res.hearts === "number") setHearts(res.hearts);
          })
          .catch(() => {});
      });
    return () => {
      active = false;
    };
  }, [note.slug]);

  const handleLike = async () => {
    const nextOn = !liked;
    setLiked(nextOn);
    setHearts((h) => Math.max(0, h + (nextOn ? 1 : -1)));
    try {
      const res = await toggleHeart(heartKey, nextOn);
      if (typeof res?.hearts === "number") setHearts(res.hearts);
      localStorage.setItem(localHeartKey, nextOn ? "1" : "0");
    } catch {
      setLiked(!nextOn);
      setHearts((h) => Math.max(0, h + (nextOn ? -1 : 1)));
    }
  };

  return (
    <>
      <main className="note-detail-page">
        <a
          href="/notes"
          className="work-detail-close"
          aria-label="Close the note"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate("/notes");
            }
          }}
        >
          ×
        </a>

        <article className="note-detail-article">
          <PostageStamp note={note} />
          <h1>{note.title}</h1>
          <p>{note.summary}</p>

          <div className="note-detail-meta">
            <span>{note.date}</span>
            <span>{note.readTime || "3 min read"}</span>
            <span>{note.kind}</span>
            {(note.tags || []).map((t) => (
              <span key={t} className="study-chip">
                {t}
              </span>
            ))}
          </div>

          <div className="work-detail-stats">
            <button
              type="button"
              className="work-like-btn"
              aria-pressed={liked}
              onClick={handleLike}
            >
              <span>♥</span>
              <span>{hearts > 0 ? hearts : "Like"}</span>
            </button>
            <span>{views.toLocaleString("en-US")} views</span>
          </div>

          {(note.sections || []).map((sec) => (
            <section key={sec.heading} className="note-detail-section">
              <h2>{sec.heading}</h2>
              <p>{sec.text}</p>
            </section>
          ))}

          {!note.sections &&
            note.body.map((para) => <p key={para.slice(0, 24)}>{para}</p>)}

          <div className="note-detail-ask">
            <AskPanel
              placeholder="Ask about this note"
              inkConfig={inkConfig}
            />
          </div>

          {nextNote && (
            <a
              href={`/notes/${nextNote.slug}`}
              className="note-next-card"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate(`/notes/${nextNote.slug}`);
                }
              }}
            >
              <span>Next note</span>
              <strong>{nextNote.title}</strong>
              <span>{nextNote.date}</span>
            </a>
          )}
        </article>
      </main>
      <Footer onNavigate={onNavigate} inkConfig={inkConfig} />
    </>
  );
}
