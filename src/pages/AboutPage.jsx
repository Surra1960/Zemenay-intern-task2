import { useEffect, useState } from "react";
import AskPanel from "../components/AskPanel";
import { SocialGlyph } from "../components/Icons";
import { ABOUT_ASK_PILLS } from "../data/faq";
import { SOCIAL_LINKS } from "../data/site";
import Footer from "../sections/Footer";
import { fetchWhere } from "../utils/api";
import "../styles/about.css";

const TESTIMONIALS = [
  {
    name: "Gabriel Van Vemde",
    role: "Head of Design at EPAM Systems",
    quote:
      "“Andreas doesn't just design, he delivers. Acts fast on feedback, communicates clearly, and delivers thoughtful UI every time.”",
  },
  {
    name: "Tim Van Den Bosch",
    role: "Founder of New Designers",
    quote:
      "“Andreas has the ability to translate abstract ideas into clear designs. Whether it's branding, pitch decks or products.”",
  },
];

const EXPERIENCE = [
  { role: "Senior Product Design Engineer", org: "Cal.com", period: "Current" },
  { role: "Product Design Engineer", org: "Schneider Electric / Neos", period: "2022–2025" },
];

const TOOLS = ["React", "TypeScript", "Vite", "Emotion", "Motion", "Three.js", "2D Canvas", "Takes"];

export default function AboutPage({ onNavigate, inkConfig }) {
  const [tab, setTab] = useState("testimonials");
  const [where, setWhere] = useState({ city: "The Hague", country: "NL" });

  useEffect(() => {
    let active = true;
    fetchWhere()
      .then((res) => {
        if (!active || !res?.city) return;
        setWhere({ city: res.city, country: res.country || "" });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <main className="about-page">
        <div className="about-top">
          <div className="about-left">
            <h1>A builder with a feeling.</h1>
            <p>
              I&apos;m Andreas, a senior product design engineer currently building
              next generation time infrastructure at <strong>Cal.com</strong>.
              Lately I&apos;ve been having the most fun building my own prototyping
              studio and small interaction experiments that leave the joy in ;)
            </p>
            <p>Outside the work, I&apos;m:</p>
            <ul>
              <li>hosting design nights</li>
              <li>running</li>
              <li>laughing at my own jokes</li>
            </ul>
            <p>
              To befriend me, reach out on X, LinkedIn or by email. I&apos;m in{" "}
              <strong>{where.city}</strong> right now.
            </p>

            <ul className="about-socials" aria-label="Social links">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    className="about-social-btn"
                    aria-label={social.label}
                    target={social.id === "email" ? undefined : "_blank"}
                    rel={social.id === "email" ? undefined : "noopener noreferrer"}
                  >
                    <SocialGlyph id={social.id} size={16} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="about-right">
            <div className="about-tabs" role="tablist" aria-label="Profile details">
              {[
                { id: "testimonials", label: "Testimonials" },
                { id: "experience", label: "Experience" },
                { id: "tools", label: "Tools" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  className="about-tab-btn"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="about-tab-panel" role="tabpanel">
              {tab === "testimonials" &&
                TESTIMONIALS.map((t) => (
                  <div key={t.name} className="about-quote-card">
                    <div className="about-quote-who">
                      {t.name} <span>/ {t.role}</span>
                    </div>
                    <p className="about-quote-text">{t.quote}</p>
                  </div>
                ))}

              {tab === "experience" &&
                EXPERIENCE.map((e) => (
                  <div key={e.org} className="about-exp-card">
                    <div className="about-quote-who">
                      {e.role} <span>· {e.org}</span>
                    </div>
                    <p className="about-quote-text">{e.period}</p>
                  </div>
                ))}

              {tab === "tools" && (
                <div className="about-tools-wrap">
                  {TOOLS.map((tool) => (
                    <span key={tool} className="study-chip">
                      {tool}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <AskPanel
              placeholder="Ask about my practice"
              pills={ABOUT_ASK_PILLS}
              inkConfig={inkConfig}
            />
          </div>
        </div>

        <div className="about-cards">
          <div className="about-bento-card">
            <div className="about-sticky-note">
              Designer, ENFJ and community builder with happy dog personality ;)
            </div>
            <span className="about-card-caption">Poland → The Hague → San Francisco</span>
          </div>

          <div className="about-bento-card">
            <div className="about-award-cube-wrap">
              <div className="about-award-cube" aria-hidden="true">
                ✳
              </div>
            </div>
            <span className="about-card-caption">
              Winner of Digital Creative Talent Awards 2026
            </span>
          </div>

          <div className="about-bento-card">
            <p className="about-quote-text">
              Hosting design nights, workshops, and Cursor café sessions across Europe and SF.
            </p>
            <span className="about-card-caption">
              Community is why I do things, can&apos;t wait to meet you too!
            </span>
          </div>
        </div>
      </main>
      <Footer onNavigate={onNavigate} inkConfig={inkConfig} />
    </>
  );
}
