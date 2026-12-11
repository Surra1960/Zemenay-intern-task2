import { useState } from "react";
import Navbar, { AwwwardsBadge } from "./components/Navbar";
import PassModal from "./components/PassModal";
import { useVisitorPass } from "./hooks/useVisitorPass";
import Hero from "./sections/Hero";

function App() {
  const visitorPass = useVisitorPass();
  const [passOpen, setPassOpen] = useState(false);
  const [pullPx, setPullPx] = useState(104);

  const handleNavigate = (href) => {
    if (href === "/" || href === "/#work") {
      const stage = document.querySelector('[data-stage="true"]');
      if (href === "/#work") {
        const workEl = document.getElementById("work");
        if (workEl) {
          workEl.scrollIntoView({ behavior: "smooth" });
          return;
        }
      }
      stage?.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="app-appearance" data-appearance="light">
      <div className="site-card" data-site-card="0">
        <div tabIndex={-1} data-stage="true">
          <div
            className="landing-wrapper"
            style={{
              "--pull": `${pullPx}px`,
            }}
          >
            <Hero
              visitorPass={visitorPass}
              onOpenPass={() => setPassOpen(true)}
              onPullChange={setPullPx}
            />
          </div>
        </div>
      </div>

      <Navbar
        currentPath="/"
        onNavigate={handleNavigate}
        inkConfig={visitorPass.inkConfig}
      />
      <AwwwardsBadge />

      <PassModal
        isOpen={passOpen}
        onClose={() => setPassOpen(false)}
        pass={visitorPass.pass}
        inkConfig={visitorPass.inkConfig}
        formattedNumber={visitorPass.formattedNumber}
        firstVisitFormatted={visitorPass.firstVisitFormatted}
        isThirdVisitDue={visitorPass.isThirdVisitDue}
        onUpdatePass={visitorPass.updatePass}
        onKeepPass={visitorPass.keepPass}
        buildShareUrl={visitorPass.buildShareUrl}
      />
    </div>
  );
}

export default App;
