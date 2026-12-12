import { useEffect, useRef, useState } from "react";
import { getCloudAnswer } from "../data/faq";
import { streamAsk } from "../utils/api";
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
  const [answerText, setAnswerText] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [history, setHistory] = useState([]);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const submitQuestion = async (rawText) => {
    const text = rawText.trim();
    if (!text || loading) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setErrorMsg("");
    setAnswerText("");

    try {
      const finalReply = await streamAsk(
        text,
        history,
        (partial) => {
          setAnswerText(partial);
        },
        controller.signal
      );
      setHistory((prev) => [
        ...prev.slice(-4),
        { role: "user", content: text },
        { role: "assistant", content: finalReply },
      ]);
      setLoading(false);
    } catch (err) {
      if (err.name === "AbortError") return;
      // Graceful offline fallback when API server is not running
      setAnswerText(getCloudAnswer(text).join("\n\n"));
      setErrorMsg("Answered locally (API server offline).");
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitQuestion(question);
  };

  const paragraphs = answerText
    ? answerText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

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
        {loading && paragraphs.length === 0 && (
          <div className="ask-reply ask-thinking" role="status">
            Thinking…
          </div>
        )}

        {paragraphs.length > 0 && (
          <div className="ask-reply" aria-live="polite">
            {paragraphs.map((para, idx) => (
              <p key={`${idx}-${para.slice(0, 18)}`}>{para}</p>
            ))}
          </div>
        )}

        {errorMsg && (
          <div className="ask-reply ask-thinking" role="status">
            <p>{errorMsg}</p>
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
