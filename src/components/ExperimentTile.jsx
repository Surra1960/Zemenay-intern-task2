export function ExperimentVisual({ slug, kind }) {
  switch (slug) {
    case "radial-menu":
      return (
        <div className="exp-art exp-radial">
          <div className="radial-ring">
            <span />
            <span />
            <span />
            <span />
            <span className="core" />
          </div>
        </div>
      );
    case "mosaic-brand":
      return (
        <div className="exp-art exp-mosaic">
          <div className="mosaic-orb">
            <span>MOSAIC</span>
            <span>MOSAIC</span>
            <span>MOSAIC</span>
          </div>
        </div>
      );
    case "fluid-cd-player":
      return (
        <div className="exp-art exp-cd">
          <div className="cd-pill">
            <span className="cd-disc" />
            <span className="cd-bar">Sands of Time</span>
            <span className="cd-play">Play</span>
          </div>
        </div>
      );
    case "smart-light":
      return (
        <div className="exp-art exp-light">
          <div className="light-card">
            <div className="light-beam" />
          </div>
        </div>
      );
    case "hue-picker":
      return (
        <div className="exp-art exp-hue">
          <div className="hue-grid">
            {Array.from({ length: 9 }).map((_, i) => (
              <span key={i} />
            ))}
          </div>
        </div>
      );
    case "idea-forest":
      return (
        <div className="exp-art exp-forest">
          <svg viewBox="0 0 180 120" className="forest-svg" aria-hidden="true">
            <path d="M90 60 L45 32 M90 60 L138 35 M90 60 L42 88 M90 60 L132 90 M90 60 L90 20" stroke="rgba(0,0,0,0.22)" strokeWidth="1.2" />
            <circle cx="90" cy="60" r="6" fill="#222" />
            <circle cx="45" cy="32" r="4" fill="#666" />
            <circle cx="138" cy="35" r="4" fill="#666" />
            <circle cx="42" cy="88" r="4" fill="#666" />
            <circle cx="132" cy="90" r="4" fill="#666" />
            <circle cx="90" cy="20" r="4" fill="#666" />
          </svg>
        </div>
      );
    case "voxel-clock":
      return (
        <div className="exp-art exp-voxel">
          <div className="voxel-face">7:14</div>
        </div>
      );
    case "waveform":
      return (
        <div className="exp-art exp-wave">
          <div className="wave-bars">
            {[24, 48, 72, 38, 86, 56, 30, 64, 42, 22].map((h, i) => (
              <span key={i} style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      );
    case "ossa-type":
      return (
        <div className="exp-art exp-ossa">
          <span>Aa</span>
        </div>
      );
    case "siri-finger":
      return (
        <div className="exp-art exp-siri">
          <div className="siri-orb" />
        </div>
      );
    default:
      return (
        <div className={`exp-art exp-default exp-theme-${slug}`}>
          <span className="exp-badge">{kind}</span>
        </div>
      );
  }
}

export default function ExperimentTile({ experiment, onSelect }) {
  const handleClick = (e) => {
    if (onSelect) {
      e.preventDefault();
      onSelect(experiment);
    }
  };

  return (
    <li>
      <a
        className="lift"
        href={`#play/${experiment.slug}`}
        aria-label={`${experiment.title}, ${experiment.kind}`}
        onClick={handleClick}
      >
        <span
          className="tile"
          style={
            experiment.poster
              ? { backgroundImage: `url(${experiment.poster})` }
              : undefined
          }
        >
          {experiment.video ? (
            <video
              className="tile-video"
              src={experiment.video}
              loop
              muted
              playsInline
              preload="none"
              aria-hidden="true"
            />
          ) : (
            <ExperimentVisual slug={experiment.slug} kind={experiment.kind} />
          )}
        </span>
      </a>
    </li>
  );
}
