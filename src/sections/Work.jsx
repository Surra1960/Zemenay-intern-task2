import { useEffect, useRef, useState } from "react";
import { CASE_STUDIES, EXPERIMENTS } from "../data/work";
import CaseStudyMockup from "../components/CaseStudyMockup";
import ExperimentTile, { ExperimentVisual } from "../components/ExperimentTile";
import { ArrowUpRightIcon } from "../components/Icons";
import "../styles/work.css";

export default function Work({ onNavigate, onHeightChange }) {
  const sectionRef = useRef(null);
  const [selectedExp, setSelectedExp] = useState(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !onHeightChange) return undefined;

    const update = () => onHeightChange(el.offsetHeight);
    update();

    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [onHeightChange]);

  const handleStudyClick = (e, href) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <div id="work" ref={sectionRef} className="block work">
      <section className="work-grid" aria-label="Selected work and experiments">
        <div className="work-studies">
          {CASE_STUDIES.map((study) => (
            <article key={study.slug} className="study">
              <a
                className="lift"
                href={study.href}
                onClick={(e) => handleStudyClick(e, study.href)}
              >
                <span className="card">
                  <CaseStudyMockup slug={study.slug} />
                  <span className="study-arrow" aria-hidden="true">
                    <ArrowUpRightIcon size={15} />
                  </span>
                </span>
                <div className="study-tags">
                  {study.tags.map((tag) => (
                    <span key={tag} className="study-chip">
                      {tag}
                    </span>
                  ))}
                </div>
                <h2 className="study-title">{study.title}</h2>
                <p className="study-sub">{study.subtitle}</p>
              </a>
            </article>
          ))}
        </div>

        <ul className="wall" aria-label="Experiments">
          {EXPERIMENTS.map((exp) => (
            <ExperimentTile
              key={exp.slug}
              experiment={exp}
              onSelect={setSelectedExp}
            />
          ))}
        </ul>
      </section>

      {selectedExp && (
        <div
          className="exp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedExp.title}
          onClick={() => setSelectedExp(null)}
        >
          <div
            className="exp-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="exp-modal-head">
              <div>
                <span className="study-chip">{selectedExp.kind}</span>
                <h3>{selectedExp.title}</h3>
              </div>
              <button
                type="button"
                className="exp-modal-close"
                aria-label="Close experiment preview"
                onClick={() => setSelectedExp(null)}
              >
                ×
              </button>
            </div>
            <div className="exp-modal-media">
              <ExperimentVisual slug={selectedExp.slug} kind={selectedExp.kind} />
            </div>
            <p className="exp-modal-desc">{selectedExp.description}</p>
            <div className="exp-modal-actions">
              <a
                href="/play"
                className="exp-modal-btn"
                onClick={(e) => {
                  setSelectedExp(null);
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate("/play");
                  }
                }}
              >
                Open Wall of Work
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
