import { useEffect, useState } from "react";
import HorseStripedCanvas from "../components/HorseStripedCanvas";
import { SocialGlyph } from "../components/Icons";
import { NAV_LINKS, SITE_META, SOCIAL_LINKS } from "../data/site";
import "../styles/footer.css";

const CITIES = [
  { id: "wroclaw", label: "Wrocław, PL", timeZone: "Europe/Warsaw", here: false },
  { id: "the-hague", label: "The Hague, NL", timeZone: "Europe/Amsterdam", here: true },
  { id: "sf", label: "San Francisco, US", timeZone: "America/Los_Angeles", here: false },
];

function formatCityClock(now, timeZone) {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);

  const hourNum = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "numeric",
      hour12: false,
    }).format(now)
  );

  const gmtPart =
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      timeZoneName: "shortOffset",
    })
      .formatToParts(now)
      .find((p) => p.type === "timeZoneName")?.value || "GMT";

  const isDay = hourNum >= 6 && hourNum < 20;
  return { time, gmt: gmtPart, isDay };
}

export default function Footer({ onNavigate, visitorNumber = 15480, inkConfig }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const handleNavClick = (e, href) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <div id="contact" className="block screen contact-footer">
      <footer aria-label="Site footer">
        <div className="site-footer-words">
          <div className="site-footer-left">
            <h2 className="site-footer-signature">{SITE_META.fullName}</h2>

            <ul className="site-footer-socials" aria-label="Elsewhere">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    className="site-footer-social-link"
                    target={social.id === "email" ? undefined : "_blank"}
                    rel={social.id === "email" ? undefined : "noopener noreferrer"}
                  >
                    <SocialGlyph id={social.id} size={14} />
                    <span>{social.label}</span>
                  </a>
                </li>
              ))}
              {/* TODO: Connect to GET /api/stats when backend is implemented */}
              <li className="site-footer-visitors">
                <span aria-hidden="true">◉</span>
                <span>
                  <strong>{visitorNumber.toLocaleString("en-US")}</strong> visitors
                </span>
              </li>
            </ul>
          </div>

          <nav className="site-footer-site" aria-label="Footer">
            <ul className="site-footer-list">
              {NAV_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="site-footer-clocks" aria-label="Local times">
            {CITIES.map((city) => {
              const info = formatCityClock(now, city.timeZone);
              return (
                <li
                  key={city.id}
                  className={`site-footer-zone${city.here ? " site-footer-here" : ""}`}
                >
                  <span aria-hidden="true">{info.isDay ? "☀" : "☾"}</span>
                  <span>{city.label}</span>
                  <span>{info.time}</span>
                  <span>{info.gmt}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <HorseStripedCanvas deep={inkConfig?.deep || "#00AAFF"} />
      </footer>
    </div>
  );
}
