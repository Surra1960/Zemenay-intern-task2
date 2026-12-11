import { useEffect, useRef, useState } from "react";
import { PASS_INKS, PASS_ROLES } from "../data/hero";
import { drawModalSkyCanvas } from "../utils/sky";
import TicketCard from "./TicketCard";
import "../styles/pass-modal.css";

export default function PassModal({
  isOpen,
  onClose,
  pass,
  inkConfig,
  formattedNumber,
  firstVisitFormatted,
  isThirdVisitDue,
  onUpdatePass,
  onKeepPass,
  buildShareUrl,
}) {
  const skyRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const renderSky = () => {
      drawModalSkyCanvas(skyRef.current, {
        seed: 77,
        deep: inkConfig.deep,
        mid: inkConfig.mid,
        pale: "#FFFFFF",
        band: "border",
      });
    };
    renderSky();
    window.addEventListener("resize", renderSky);
    return () => window.removeEventListener("resize", renderSky);
  }, [isOpen, inkConfig]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 10, ry: nx * 12 });
  };

  const handleCopy = async () => {
    const url = buildShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onKeepPass();
    onClose();
  };

  return (
    <div
      className="pass-dialog-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pass-title"
      aria-describedby="pass-line"
    >
      <canvas ref={skyRef} className="pass-dialog-sky" aria-hidden="true" />
      <button
        type="button"
        className="pass-dialog-close"
        aria-label="Close visitor pass"
        onClick={onClose}
      >
        ×
      </button>

      <div className="pass-dialog-inner">
        <div
          className="pass-dialog-ticket-wrap"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        >
          <div
            className="pass-dialog-tilt"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <TicketCard
              number={pass.number}
              formattedNumber={formattedNumber}
              holderName={pass.holderName}
              firstVisit={firstVisitFormatted}
              visits={pass.visits}
              passId={pass.passId}
              ink={pass.ink}
              role={
                PASS_ROLES.find((r) => r.id === pass.role)?.label || ""
              }
            />
          </div>
        </div>

        <form className="pass-dialog-panel" onSubmit={handleSubmit}>
          <header>
            <h2 id="pass-title">
              {isThirdVisitDue ? "Thanks for coming back." : "Your visitor pass"}
            </h2>
            <p id="pass-line">
              {isThirdVisitDue
                ? "You have been here three times, so here is a pass with your name on it."
                : "Change what it says and how it looks whenever you like."}
            </p>
          </header>

          <label className="pass-dialog-field">
            <span className="pass-dialog-field-label">Name on the pass</span>
            <input
              className="pass-dialog-input"
              type="text"
              placeholder="Your name"
              autoComplete="name"
              spellCheck={false}
              dir="auto"
              value={pass.holderName}
              onChange={(e) => onUpdatePass({ holderName: e.target.value })}
            />
          </label>

          <div className="pass-dialog-field">
            <span className="pass-dialog-field-label" aria-hidden="true">
              Here as
            </span>
            <div
              className="pass-dialog-roles"
              role="radiogroup"
              aria-label="What you are here as"
            >
              {PASS_ROLES.map((roleItem) => {
                const checked = pass.role === roleItem.id;
                return (
                  <button
                    key={roleItem.id}
                    type="button"
                    role="radio"
                    className="pass-dialog-chip"
                    aria-checked={checked}
                    onClick={() =>
                      onUpdatePass({ role: checked ? "" : roleItem.id })
                    }
                  >
                    {roleItem.label}
                  </button>
                );
              })}
            </div>
          </div>

          <fieldset className="pass-dialog-field">
            <legend className="pass-dialog-field-label">Ink and sky</legend>
            <div
              className="pass-dialog-inks"
              role="radiogroup"
              aria-label="Ink"
            >
              {PASS_INKS.map((inkItem) => (
                <label key={inkItem.id} className="pass-dialog-swatch">
                  <input
                    type="radio"
                    name="pass-ink"
                    aria-label={inkItem.label}
                    checked={pass.ink === inkItem.id}
                    onChange={() => onUpdatePass({ ink: inkItem.id })}
                  />
                  <span
                    className="pass-dialog-dot"
                    style={{ "--swatch": inkItem.swatch }}
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <div className="pass-dialog-actions">
            <button type="submit" className="pass-dialog-btn-primary">
              Keep my pass
            </button>
            <button
              type="button"
              className="pass-dialog-btn-secondary"
              onClick={handleCopy}
            >
              {copied ? "Link copied" : "Copy link"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
