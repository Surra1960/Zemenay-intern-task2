import { useEffect, useRef, useState } from "react";
import GlobeCanvas from "../components/GlobeCanvas";
import "../styles/not-found.css";

const CITY_PINS = [
  { flag: "🇬🇧", name: "London", top: "28%", left: "14%" },
  { flag: "🇵🇱", name: "Wrocław", top: "37%", left: "17%" },
  { flag: "🇧🇪", name: "Brussels", top: "46%", left: "13%" },
  { flag: "🇫🇷", name: "Nice", top: "55%", left: "18%" },
  { flag: "🇮🇹", name: "Rome", top: "64%", left: "16%" },
  { flag: "🇪🇸", name: "Barcelona", top: "73%", left: "10%" },
  { flag: "🇵🇹", name: "Lisbon", top: "82%", left: "15%" },
  { flag: "🇰🇷", name: "Seoul", top: "30%", left: "72%" },
];

export default function NotFoundPage({ onNavigate, inkConfig }) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.close?.();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleSynthPreview = () => {
    if (playing) {
      audioRef.current?.close?.();
      audioRef.current = null;
      setPlaying(false);
      return;
    }

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        setPlaying(true);
        return;
      }
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioRef.current = ctx;
      setPlaying(true);
    } catch {
      setPlaying((v) => !v);
    }
  };

  return (
    <main className="not-found-section">
      <div className="not-found-globe-stage">
        <GlobeCanvas
          progress={0.8}
          deep={inkConfig?.deep || "#00AAFF"}
          mid={inkConfig?.mid || "#77CCFF"}
        />

        <button
          type="button"
          className="not-found-track"
          aria-pressed={playing}
          onClick={toggleSynthPreview}
        >
          <span
            className={`not-found-track-disc${playing ? " playing" : ""}`}
            aria-hidden="true"
          />
          <span className="not-found-track-meta">
            <strong>Synthwave Dream</strong>
            <span>Lowtone Music · {playing ? "Playing" : "Preview"}</span>
          </span>
        </button>

        {CITY_PINS.map((pin) => (
          <span
            key={pin.name}
            className="not-found-pin"
            style={{ top: pin.top, left: pin.left }}
          >
            <span>{pin.flag}</span>
            <span>{pin.name}</span>
          </span>
        ))}
      </div>

      <div className="not-found-copy">
        <h1>Oops, you went a bit off track</h1>
        <p>Let&apos;s listen to some cool tracks while you&apos;re here.</p>
        <a
          href="/"
          className="not-found-home"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate("/");
            }
          }}
        >
          Return home
        </a>
      </div>
    </main>
  );
}
