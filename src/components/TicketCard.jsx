import { useEffect, useRef } from "react";
import { PASS_INKS } from "../data/hero";
import { drawPassStripCanvas } from "../utils/passCodec";
import { drawTicketSkyCanvas } from "../utils/sky";
import "../styles/ticket.css";

export default function TicketCard({
  number,
  formattedNumber,
  holderName,
  firstVisit,
  visits,
  passId,
  ink = "blue",
  role,
  sharedView = false,
}) {
  const skyRef = useRef(null);
  const stripRef = useRef(null);
  const inkObj = PASS_INKS.find((item) => item.id === ink) || PASS_INKS[0];

  useEffect(() => {
    drawTicketSkyCanvas(skyRef.current, {
      number,
      ink,
      deep: inkObj.deep,
      mid: inkObj.mid,
      pale: "#FFFFFF",
    });
    drawPassStripCanvas(stripRef.current, {
      passId,
      deep: inkObj.deep,
      mid: inkObj.mid,
      pale: "#FFFFFF",
    });
  }, [number, ink, inkObj, passId]);

  const meaningText = sharedView
    ? `The ${formattedNumber}th person to pick up a pass here.`
    : `You are the ${formattedNumber}th person to pick up a pass here.`;

  const label = `Visitor pass No. ${formattedNumber}. ${meaningText}`;

  return (
    <span
      data-pass="true"
      className="ticket-card"
      role="img"
      aria-label={label}
      style={{
        "--pass-deep": inkObj.deep,
        "--pass-mid": `color-mix(in srgb, ${inkObj.deep} 42%, var(--palette-b0))`,
        "--pass-pale": "var(--palette-b0)",
      }}
    >
      <span className="paper" />
      <span className="head">
        <span>Visitor pass</span>
        <span className="number">No. {formattedNumber}</span>
      </span>
      <canvas ref={skyRef} className="sky" />
      <span className={`holder${holderName ? "" : " empty"}`} dir="auto">
        {holderName || "Your name"}
      </span>
      {role && <span className="role-line">{role}</span>}
      <span className="meaning">{meaningText}</span>
      <span className="facts">
        <span className="label">First visit</span>
        <span className="value">{firstVisit}</span>
        <span className="label">Visits</span>
        <span className="value">{visits}</span>
        <span className="label">Pass ID</span>
        <span className="value id">
          <canvas ref={stripRef} className="strip" />
          {passId}
        </span>
      </span>
    </span>
  );
}
