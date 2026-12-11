import { useState } from "react";
import AskPanel from "../components/AskPanel";
import { SMALL_TALK_FAQS } from "../data/faq";
import "../styles/small-talk.css";

export default function SmallTalk({ inkConfig }) {
  const [openId, setOpenId] = useState(null);

  return (
    <section id="small-talk" className="block talk" aria-label="Small talk FAQ">
      <div className="talk-grid">
        <div className="talk-side">
          <h2>Small talk</h2>
          <p className="talk-dek">
            The short ones are here. For anything else, ask the cloud.
          </p>
        </div>

        <div className="talk-body">
          <ul className="talk-list">
            {SMALL_TALK_FAQS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <li key={item.id} className="talk-item">
                  <button
                    type="button"
                    className="talk-row"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                  >
                    <span>{item.question}</span>
                    <span className="talk-sign" aria-hidden="true">
                      +
                    </span>
                  </button>
                  {isOpen && (
                    <div className="talk-answer">
                      {item.paragraphs.map((p) => (
                        <p key={p.slice(0, 20)}>{p}</p>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <AskPanel
            placeholder="Ask the cloud anything else"
            large
            inkConfig={inkConfig}
          />
        </div>
      </div>
    </section>
  );
}
