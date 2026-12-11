import { useEffect, useRef, useState } from "react";
import { getCloudAnswer } from "../data/faq";
import { fillDitherCell, mulberry32 } from "../utils/sky";
import "../styles/ask-panel.css";

function AskCloudIcon({ deep = "#00AAFF", mid = "#77CCFF" }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.round(28 * dpr);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cells = 7;
    const cell = size / cells;
    const rand = mulberry32(88);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < cells; y += 1) {
      for (let x = 0; x < cells; x += 1) {
        const tone = rand() > 0.65 ? 4 : rand() > 0.35 ? 3 : rand() > 0.15 ? 2 : 1;
        fillDitherCell(
          ctx,
          Math.floor(x * cell),
          Math.floor(y * cell),
          Math.ceil(cell),
          tone,
          deep,
          mid,
          "#FFFFFF"
        );
      }
    }
  }, [deep, mid]);

  return <canvas ref={ref} className="ask-cloud-icon" aria-hidden="true" />;
}

export default function AskPanel({
  placeholder = "Ask the cloud anything else",
  large = false,
  pills = [],
  inkConfig = { deep: "#00AAFF", mid: "#77CCFF" },
}) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [loading, setLoading] = useState(false);

  const submitQuestion = (rawText) => {
    const text = rawText.trim();
    if (!text) return;
    setLoading(true);
    setAnswer(null);

    // Simulated async delay; replace with streaming POST /api/ask when backend is added
    window.setTimeout(() => {
      setAnswer(getCloudAnswer(text));
      setLoading(false);
    }, 240);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitQuestion(question);
  };

  return (
    <div className={`ask-panel${large ? " large" : ""}`}>
      <form className="ask-row" onSubmit={handleSubmit}>
        <AskCloudIcon deep={inkConfig.deep} mid={inkConfig.mid} />
        <input
          type="text"
          placeholder={placeholder}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button
          type="submit"
          className="ask-send"
          aria-label="Ask"
          disabled={!question.trim() || loading}
        >
          ↑
        </button>
      </form>

      <div className="ask-under">
        {loading && (
          <div className="ask-reply ask-thinking" role="status">
            Thinking…
          </div>
        )}

        {answer && (
          <div className="ask-reply" aria-live="polite">
            {answer.map((para) => (
              <p key={para.slice(0, 24)}>{para}</p>
            ))}
          </div>
        )}

        {pills.length > 0 && (
          <ul className="ask-pills">
            {pills.map((pill) => (
              <li key={pill}>
                <button
                  type="button"
                  onClick={() => {
                    setQuestion(pill);
                    submitQuestion(pill);
                  }}
                >
                  {pill}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
