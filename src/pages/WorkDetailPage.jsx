import { useEffect, useState } from "react";
import CaseStudyMockup from "../components/CaseStudyMockup";
import { CASE_STUDIES } from "../data/work";
import Footer from "../sections/Footer";
import { fetchPathStats, recordPageView, toggleHeart } from "../utils/api";
import "../styles/work-detail.css";

export default function WorkDetailPage({ slug, onNavigate, inkConfig }) {
  const study = CASE_STUDIES.find((item) => item.slug === slug) || CASE_STUDIES[0];
  const pathKey = `work/${study.slug}`;
  const localHeartKey = `hearted:${pathKey}`;

  const [liked, setLiked] = useState(() => {
    try {
      return localStorage.getItem(localHeartKey) === "1";
    } catch {
      return false;
    }
  });
  const [hearts, setHearts] = useState(study.hearts || 0);
  const [views, setViews] = useState(study.views || 0);
  const [heartError, setHeartError] = useState(false);

  useEffect(() => {
    let active = true;
    const apiPath = `/work/${study.slug}`;

    recordPageView(apiPath)
      .then((data) => {
        if (!active || !data) return;
        if (typeof data.views === "number") setViews(data.views);
        if (typeof data.hearts === "number") setHearts(data.hearts);
      })
      .catch(() => {
        fetchPathStats(apiPath)
          .then((data) => {
            if (!active || !data) return;
            if (typeof data.views === "number") setViews(data.views);
            if (typeof data.hearts === "number") setHearts(data.hearts);
          })
          .catch(() => {});
      });

    return () => {
      active = false;
    };
  }, [study.slug]);

  const handleLikeToggle = async () => {
    const nextOn = !liked;
    setHeartError(false);
    setLiked(nextOn);
    setHearts((h) => Math.max(0, h + (nextOn ? 1 : -1)));

    try {
      const data = await toggleHeart(pathKey, nextOn);
      if (typeof data?.hearts === "number") setHearts(data.hearts);
      localStorage.setItem(localHeartKey, nextOn ? "1" : "0");
    } catch {
      setLiked(!nextOn);
      setHearts((h) => Math.max(0, h + (nextOn ? -1 : 1)));
      setHeartError(true);
    }
  };

  return (
    <>
      <main className="work-detail-page">
        <a
          href="/#work"
          className="work-detail-close"
          aria-label="Close case study"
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
          <div className="work-detail-company">
            <span className="work-detail-badge" aria-hidden="true">
              {study.companyBadge}
            </span>
            <span>{study.company}</span>
          </div>

          <h1 className="work-detail-h1">{study.title}</h1>
          <p className="work-detail-summary">{study.summary}</p>

          <div className="work-detail-bar">
            <div className="work-detail-stats">
              <button
                type="button"
                className="work-like-btn"
                aria-pressed={liked}
                aria-label={`Like, ${hearts} hearts`}
                onClick={handleLikeToggle}
              >
                <span>♥</span>
                <span>{hearts > 0 ? hearts : liked ? "Liked" : "Like"}</span>
              </button>
              <span>{views.toLocaleString("en-US")} views</span>
              {heartError && (
                <span className="work-like-err" role="status">
                  Could not save heart
                </span>
              )}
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
              <dt>Timeline</dt>
              <dd>{study.timeline}</dd>
            </div>
            <div>
              <dt>Team</dt>
              <dd>{study.team}</dd>
            </div>
          </dl>

          <div className="work-detail-preview">
            <CaseStudyMockup slug={study.slug} />
          </div>

          {study.sections?.map((sec) => (
            <section key={sec.heading} className="work-detail-section">
              <h2>{sec.heading}</h2>
              <p>{sec.body}</p>
            </section>
          ))}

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
