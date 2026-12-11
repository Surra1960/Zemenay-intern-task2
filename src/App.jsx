import { useState } from "react";
import Navbar, { AwwwardsBadge } from "./components/Navbar";
import PassModal from "./components/PassModal";
import { useVisitorPass } from "./hooks/useVisitorPass";
import Community from "./sections/Community";
import Footer from "./sections/Footer";
import Hero from "./sections/Hero";
import SmallTalk from "./sections/SmallTalk";
import Values from "./sections/Values";
import Work from "./sections/Work";
import Writing from "./sections/Writing";

function App() {
  const visitorPass = useVisitorPass();
  const [passOpen, setPassOpen] = useState(false);
  const [pullPx, setPullPx] = useState(104);
  const [workHeight, setWorkHeight] = useState(1793);

  const handleNavigate = (href) => {
    const stage = document.querySelector('[data-stage="true"]');
    if (href === "/#work") {
      document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (href === "/") {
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
              "--work": `${workHeight}px`,
              "--pull": `${pullPx}px`,
            }}
          >
            <Hero
              visitorPass={visitorPass}
              onOpenPass={() => setPassOpen(true)}
              onPullChange={setPullPx}
            />
            <Work onNavigate={handleNavigate} onHeightChange={setWorkHeight} />
            <Values inkConfig={visitorPass.inkConfig} />
            <Community onNavigate={handleNavigate} />
            <Writing onNavigate={handleNavigate} />
            <SmallTalk inkConfig={visitorPass.inkConfig} />
            <Footer
              onNavigate={handleNavigate}
              inkConfig={visitorPass.inkConfig}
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
