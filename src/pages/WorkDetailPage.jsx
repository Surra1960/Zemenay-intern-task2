import { useState } from "react";
import CaseStudyMockup from "../components/CaseStudyMockup";
import { CASE_STUDIES } from "../data/work";
import Footer from "../sections/Footer";
import "../styles/work-detail.css";

export default function WorkDetailPage({ slug, onNavigate, inkConfig }) {
  const study = CASE_STUDIES.find((item) => item.slug === slug) || CASE_STUDIES[0];
  const [liked, setLiked] = useState(false);

  return (
    <>
      <main className="work-detail-page">
        <a
          href="/#work"
          className="work-detail-close"
          aria-label="Back to work"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate("/#work");
            }
          }}
        >
          ×
        </a>

        <article className="work-detail-inner">
          <h1 className="work-detail-h1">{study.title}</h1>
          <p className="work-detail-summary">{study.summary}</p>

          <div className="work-detail-bar">
            <div className="work-detail-stats">
              {/* TODO: Connect to POST /api/hearts and GET /api/stats?path=... */}
              <button
                type="button"
                className="work-like-btn"
                aria-pressed={liked}
                onClick={() => setLiked((v) => !v)}
              >
                <span>♥</span>
                <span>{liked ? "Liked" : "Like"}</span>
              </button>
              <span>
                {(study.views + (liked ? 1 : 0)).toLocaleString("en-US")} views
              </span>
            </div>

            <div className="study-tags">
              {study.tags.map((tag) => (
                <span key={tag} className="study-chip">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <dl className="work-detail-meta">
            <div>
              <dt>Industry</dt>
              <dd>{study.industry}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{study.status}</dd>
            </div>
            <div>
              <dt>Team</dt>
              <dd>{study.team}</dd>
            </div>
          </dl>

          <div className="work-detail-preview">
            <CaseStudyMockup slug={study.slug} />
          </div>

          <ul className="work-detail-highlights">
            {study.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </main>
      <Footer onNavigate={onNavigate} inkConfig={inkConfig} />
    </>
  );
}
