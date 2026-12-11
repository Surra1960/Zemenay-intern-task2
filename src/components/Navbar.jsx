import { useEffect, useRef, useState } from "react";
import { NAV_LINKS, SITE_META, SOCIAL_LINKS } from "../data/site";
import { fillDitherCell, mulberry32 } from "../utils/sky";
import { ArrowUpRightIcon, HorseMark, SocialGlyph } from "./Icons";
import "../styles/navbar.css";

function DrawerSkyIcon({ kind, deep, mid }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.round(44 * dpr);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cells = 11;
    const cell = size / cells;
    const rand = mulberry32(kind.charCodeAt(0) * 31);

    for (let y = 0; y < cells; y += 1) {
      for (let x = 0; x < cells; x += 1) {
        const tone = rand() > 0.62 ? 4 : rand() > 0.3 ? 3 : 2;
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

    // White pixel glyph overlay matching inspected mobile menu icons
    ctx.fillStyle = "#FFFFFF";
    const px = (cx, cy, cw, ch) => {
      ctx.fillRect(cx * cell, cy * cell, cw * cell, ch * cell);
    };

    if (kind === "work") {
      px(2, 2.5, 7, 6);
    } else if (kind === "about") {
      px(4, 2.5, 3, 1.5);
      px(3, 4, 5, 1.5);
      px(2, 5.5, 7, 3);
    } else if (kind === "writing") {
      px(2, 2.5, 7, 1.2);
      px(2, 4.8, 7, 1.2);
      px(2, 7.1, 4.5, 1.2);
    } else if (kind === "play") {
      px(3.5, 2, 1.5, 7);
      px(5, 3, 1.5, 5);
      px(6.5, 4, 1.5, 3);
      px(8, 5, 1, 1);
    }
  }, [kind, deep, mid]);

  return <canvas ref={canvasRef} className="site-nav-drawer-icon" aria-hidden="true" />;
}

export function AwwwardsBadge() {
  return (
    <a
      className="awwwards-badge"
      href={SITE_META.awwwardsUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Andreas's portfolio on Awwwards, opens in a new tab"
    >
      <span className="awwwards-badge-mark" aria-hidden="true">
        W.
      </span>
      <span className="awwwards-badge-text">Honors</span>
    </a>
  );
}

export default function Navbar({
  currentPath = "/",
  onNavigate,
  inkConfig = { deep: "#00AAFF", mid: "#77CCFF" },
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [away, setAway] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const stage = document.querySelector('[data-stage="true"]');
    if (!stage) return undefined;

    const onScroll = () => {
      const y = stage.scrollTop;
      const goingDown = y > lastScrollY.current + 6;
      const goingUp = y < lastScrollY.current - 6;

      if (y < 140) {
        setAway(false);
      } else if (goingDown) {
        setAway(true);
      } else if (goingUp) {
        setAway(false);
      }
      lastScrollY.current = y;
    };

    stage.addEventListener("scroll", onScroll, { passive: true });
    return () => stage.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleLinkClick = (e, href) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(href);
    }
    setMenuOpen(false);
  };

  return (
    <div
      className={`site-nav-wrap${away ? " away" : ""}${menuOpen ? " menu-open" : ""}`}
    >
      <div
        className={`site-nav-scrim${menuOpen ? " open" : ""}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      <header className="site-nav-bar" role="banner">
        <div className="site-nav-pill">
          <a
            href="/"
            className="site-nav-home"
            aria-label="Andreas, home"
            onClick={(e) => handleLinkClick(e, "/")}
          >
            <HorseMark size={18} />
          </a>

          <nav aria-label="Main">
            <ul className="site-nav-links">
              {NAV_LINKS.map((item) => {
                const isActive =
                  item.href !== "/#work" && currentPath.startsWith(item.href);
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      className={`site-nav-link${isActive ? " active" : ""}`}
                      onClick={(e) => handleLinkClick(e, item.href)}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            type="button"
            className="site-nav-menu-btn"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? "×" : ":"}
          </button>
        </div>

        <div className="site-nav-cta-group">
          <a
            href={SITE_META.bookCallUrl}
            className="site-nav-cta-pill"
            target="_blank"
            rel="noopener noreferrer"
          >
            Book a call
          </a>
          <a
            href={SITE_META.bookCallUrl}
            className="site-nav-cta-circle"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Book a call"
          >
            <ArrowUpRightIcon size={15} />
          </a>
        </div>
      </header>

      {menuOpen && (
        <div className="site-nav-drawer">
          <ul className="site-nav-drawer-list">
            {NAV_LINKS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className="site-nav-drawer-item"
                  onClick={(e) => handleLinkClick(e, item.href)}
                >
                  <DrawerSkyIcon
                    kind={item.iconKind}
                    deep={inkConfig.deep}
                    mid={inkConfig.mid}
                  />
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>

          <ul className="site-nav-drawer-socials" aria-label="Elsewhere">
            {SOCIAL_LINKS.map((social) => (
              <li key={social.id}>
                <a
                  href={social.href}
                  className="site-nav-social-pill"
                  target={social.id === "email" ? undefined : "_blank"}
                  rel={social.id === "email" ? undefined : "noopener noreferrer"}
                >
                  <SocialGlyph id={social.id} size={13} />
                  <span>{social.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
