import { useState } from "react";
import CommunityRing from "../components/CommunityRing";
import { ArrowUpRightIcon } from "../components/Icons";
import "../styles/community.css";

export default function Community({ onNavigate }) {
  const [activePhoto, setActivePhoto] = useState(null);

  const handleAboutClick = (e) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate("/about");
    }
  };

  return (
    <section className="block screen community" aria-label="Beyond work community">
      <CommunityRing onSelectItem={setActivePhoto} />

      <div className="community-centre">
        <h2>
          Beyond
          <br />
          work
        </h2>
        <p>
          Always moving, rarely alone. Hosting design nights, doing ambassador
          work for{" "}
          <span className="partner-badge" aria-hidden="true">
            X
          </span>
          <strong>SpaceXSI</strong>,{" "}
          <span className="partner-badge" aria-hidden="true">
            M
          </span>
          <strong>Mobbin</strong> and{" "}
          <span className="partner-badge" aria-hidden="true">
            II
          </span>
          <strong>ElevenLabs</strong>, with many many laughs in between ;)
        </p>

        <div className="community-cta-group">
          <a
            href="/about"
            className="community-cta-pill"
            onClick={handleAboutClick}
          >
            More about me
          </a>
          <a
            href="/about"
            className="community-cta-circle"
            aria-label="More about me"
            onClick={handleAboutClick}
          >
            <ArrowUpRightIcon size={15} />
          </a>
        </div>
      </div>

      {activePhoto && (
        <div className="community-toast" role="status">
          <span>{activePhoto.caption}</span>
          <button
            type="button"
            aria-label="Dismiss caption"
            onClick={() => setActivePhoto(null)}
          >
            ×
          </button>
        </div>
      )}
    </section>
  );
}
