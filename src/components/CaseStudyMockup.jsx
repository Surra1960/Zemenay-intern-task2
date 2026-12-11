import { HorseMark } from "./Icons";

export default function CaseStudyMockup({ slug }) {
  if (slug === "design-studio") {
    return (
      <div className="mockup-takes" aria-hidden="true">
        <div className="mockup-takes-sky" />
        <div className="mockup-takes-window">
          <aside className="mockup-takes-sidebar">
            <div className="mockup-takes-brand">
              <HorseMark size={13} />
              <span>Takes</span>
            </div>
            <div className="mockup-takes-search">Search · ⌘K</div>
            <div className="mockup-takes-tabs">
              <span className="active">Layers</span>
              <span>Studio</span>
              <span>Guide</span>
            </div>
            <div className="mockup-takes-tree">
              <div className="tree-label">Files · Decisions</div>
              <div className="tree-item">Inbox v12</div>
              <div className="tree-item active">Thread list that reads in one pass</div>
              <div className="tree-item sub">A: One dense list</div>
              <div className="tree-item sub">v11: senders get avatars</div>
              <div className="tree-item sub active">v12: unread threads</div>
              <div className="tree-item sub">B: Saved views beside</div>
            </div>
          </aside>

          <div className="mockup-takes-canvas">
            <div className="mockup-takes-topbar">
              <span>Inbox ▾ / Thread list that reads in one pass ▾</span>
              <span className="topbar-actions">
                <span className="share-pill">Share</span>
                <span className="present-pill">▶ Present</span>
              </span>
            </div>
            <div className="mockup-takes-frames">
              {["v1", "v11", "v12", "v1", "v1"].map((ver, idx) => (
                <div key={`${ver}-${idx}`} className="takes-frame">
                  <div className="takes-frame-head">{ver}</div>
                  <div className="takes-frame-rows">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === "cal-discover") {
    return (
      <div className="mockup-cal" aria-hidden="true">
        <div className="mockup-cal-browser">
          <div className="cal-brand">Cal.com</div>
          <div className="cal-heading">
            Services in <span>New York</span>
          </div>
          <div className="cal-searchbar">
            <span>Haircuts</span>
            <span>New York</span>
            <span>Tomorrow, evening</span>
          </div>
          <div className="cal-cats">
            <span>All services</span>
            <span>Social &amp; experiences</span>
            <span>Health &amp; wellness</span>
            <span className="active">Hair &amp; beauty</span>
          </div>
          <div className="cal-cards">
            {[
              { initials: "ML", name: "Mercer & Lowe Barbers", rating: "4.9 (86)", price: "$58", tint: "#8c6239" },
              { initials: "PB", name: "Pike & Bramble Barbershop", rating: "4.8 (41)", price: "$52", tint: "#4a5d4e" },
              { initials: "HH", name: "Halvorsen Hair Studio", rating: "4.7 (63)", price: "$75", tint: "#6b5446" },
            ].map((shop) => (
              <div key={shop.initials} className="cal-shop-card">
                <div
                  className="cal-shop-photo"
                  style={{
                    background: `linear-gradient(135deg, ${shop.tint}, #1f1f1f)`,
                  }}
                >
                  <span className="cal-shop-avatar">{shop.initials}</span>
                </div>
                <div className="cal-shop-title">{shop.name}</div>
                <div className="cal-shop-meta">
                  ★ {shop.rating} · From {shop.price}
                </div>
                <div className="cal-shop-slots">
                  <span>5:00 PM</span>
                  <span>6:00 PM</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mockup-schneider" aria-hidden="true">
      <div className="schneider-screen">
        <div className="schneider-header">
          <div>
            <div className="schneider-brand">EcoStruxure EMS</div>
            <div className="schneider-sub">Green hydrogen plant</div>
          </div>
          <div className="schneider-tabs">
            <span>Energy flows</span>
            <span className="active">SLD</span>
            <span>H₂ / NH₃</span>
            <span>Forecast</span>
          </div>
          <div className="schneider-status">● Online</div>
        </div>

        <div className="schneider-kpis">
          {[
            { label: "Supply", val: "205.90", unit: "MW" },
            { label: "Electrolyzers", val: "95.23", unit: "MW" },
            { label: "H₂ output", val: "2,000", unit: "kg/h" },
            { label: "H₂ stored", val: "2,000", unit: "kg" },
            { label: "Alarms", val: "0", unit: "active" },
          ].map((kpi) => (
            <div key={kpi.label} className="schneider-kpi">
              <div className="kpi-label">{kpi.label}</div>
              <div className="kpi-val">
                {kpi.val} <span>{kpi.unit}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="schneider-topology">
          <div className="topo-row">
            <div className="topo-node">Utility · 200 MW</div>
            <div className="topo-node">Solar · 0.40 MW</div>
            <div className="topo-node">Wind · 5.20 MW</div>
            <div className="topo-node">Battery · 92%</div>
          </div>
          <div className="topo-bus" />
          <div className="topo-stacks">
            <div className="topo-stack">
              <span>Stack 1 · 3 of 3 running</span>
              <div className="stack-dots">
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className="topo-stack">
              <span>Stack 2 · 3 of 3 running</span>
              <div className="stack-dots">
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className="topo-gauge">
              <span>Compressor</span>
              <strong>13.26 MW</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
