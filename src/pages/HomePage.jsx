import { useState } from "react";
import Community from "../sections/Community";
import Footer from "../sections/Footer";
import Hero from "../sections/Hero";
import SmallTalk from "../sections/SmallTalk";
import Values from "../sections/Values";
import Work from "../sections/Work";
import Writing from "../sections/Writing";

export default function HomePage({ visitorPass, onOpenPass, onNavigate }) {
  const [pullPx, setPullPx] = useState(104);
  const [workHeight, setWorkHeight] = useState(1793);

  return (
    <div
      className="landing-wrapper"
      style={{
        "--work": `${workHeight}px`,
        "--pull": `${pullPx}px`,
      }}
    >
      <Hero
        visitorPass={visitorPass}
        onOpenPass={onOpenPass}
        onPullChange={setPullPx}
      />
      <Work onNavigate={onNavigate} onHeightChange={setWorkHeight} />
      <Values inkConfig={visitorPass.inkConfig} />
      <Community onNavigate={onNavigate} />
      <Writing onNavigate={onNavigate} />
      <SmallTalk inkConfig={visitorPass.inkConfig} />
      <Footer onNavigate={onNavigate} inkConfig={visitorPass.inkConfig} />
    </div>
  );
}
