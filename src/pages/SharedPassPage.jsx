import { useEffect, useRef, useState } from "react";
import TicketCard from "../components/TicketCard";
import { PASS_INKS, PASS_ROLES } from "../data/hero";
import { verifySharedPass } from "../utils/api";
import { formatPassDate, formatPassId } from "../utils/passCodec";
import { drawModalSkyCanvas } from "../utils/sky";
import "../styles/shared-pass.css";

export default function SharedPassPage({ pathname, search = "", onNavigate, inkConfig }) {
  const skyRef = useRef(null);
  const query = search || window.location.search || "";
  const numberPart = Number(pathname.replace("/pass/", "").split("/")[0]);
  const initialParams = new URLSearchParams(query);
  const hasToken =
    Number.isInteger(numberPart) && numberPart >= 1 && Boolean(initialParams.get("k"));

  const [state, setState] = useState(() =>
    hasToken ? { status: "loading", pass: null } : { status: "invalid", pass: null }
  );

  useEffect(() => {
    if (!hasToken) return undefined;
    let active = true;
    const params = new URLSearchParams(query);

    verifySharedPass(numberPart, params)
      .then((data) => {
        if (!active) return;
        if (data?.valid && data.pass) {
          setState({ status: "valid", pass: data.pass });
        } else {
          setState({ status: "invalid", pass: null });
        }
      })
      .catch(() => {
        if (!active) return;
        setState({ status: "invalid", pass: null });
      });

    return () => {
      active = false;
    };
  }, [numberPart, query, hasToken]);

  const activeInkId = state.pass?.ink || new URLSearchParams(query).get("i") || "blue";
  const activeInk =
    PASS_INKS.find((item) => item.id === activeInkId) || inkConfig || PASS_INKS[0];

  useEffect(() => {
    const render = () => {
      drawModalSkyCanvas(skyRef.current, {
        seed: Number.isFinite(numberPart) ? numberPart % 997 : 42,
        deep: activeInk.deep,
        mid: activeInk.mid,
        pale: "#FFFFFF",
        band: "border",
      });
    };
    render();
    window.addEventListener("resize", render);
    return () => window.removeEventListener("resize", render);
  }, [numberPart, activeInk]);

  const handleGetOwn = (e) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate("/");
    }
  };

  return (
    <main className="shared-pass-page">
      <canvas ref={skyRef} className="shared-pass-sky" aria-hidden="true" />

      <div className="shared-pass-stack">
        {state.status === "loading" && (
          <div className="shared-pass-invalid">
            <p>Checking pass…</p>
          </div>
        )}

        {state.status === "valid" && state.pass && (
          <TicketCard
            number={state.pass.number}
            formattedNumber={Number(state.pass.number).toLocaleString("en-US")}
            holderName={state.pass.name || ""}
            firstVisit={formatPassDate(state.pass.first)}
            visits={state.pass.visits || 1}
            passId={state.pass.passId || formatPassId(state.pass.number)}
            ink={state.pass.ink || "blue"}
            role={
              PASS_ROLES.find((r) => r.id === state.pass.role)?.label ||
              state.pass.role ||
              ""
            }
            sharedView
          />
        )}

        {state.status === "invalid" && (
          <div className="shared-pass-invalid">
            <h1>This link has no pass on it</h1>
            <p>
              It was changed or cut short on its way here. Passes print for
              people who come back to this site a few times.
            </p>
          </div>
        )}

        <a href="/" className="shared-pass-cta" onClick={handleGetOwn}>
          Get your own
        </a>
      </div>
    </main>
  );
}
