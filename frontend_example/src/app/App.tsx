import { useState, useEffect } from "react";
import Landing from "./views/Landing";
import BigScreen from "./views/BigScreen";
import MobileView from "./views/MobileView";

type View = "landing" | "screen" | "mobile";

function getInitialView(): View {
  const hash = window.location.hash;
  if (hash === "#screen") return "screen";
  if (hash === "#mobile") return "mobile";
  return "landing";
}

export default function App() {
  const [view, setView] = useState<View>(getInitialView);

  useEffect(() => {
    const handler = () => setView(getInitialView());
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);

  const navigate = (v: "screen" | "mobile") => {
    window.location.hash = v;
    setView(v);
  };

  const goHome = () => {
    window.location.hash = "";
    setView("landing");
  };

  if (view === "screen") return (
    <div className="relative">
      <BackBtn onClick={goHome} />
      <BigScreen />
    </div>
  );

  if (view === "mobile") return (
    <div className="relative">
      <MobileView />
    </div>
  );

  return <Landing onSelect={navigate} />;
}

function BackBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        position: "fixed",
        top: 14,
        left: 14,
        zIndex: 999,
        padding: "6px 14px",
        borderRadius: 20,
        background: "rgba(255,255,255,0.25)",
        backdropFilter: "blur(8px)",
        border: "1px solid rgba(192,132,252,0.3)",
        color: "#7c3aed",
        fontSize: 12,
        cursor: "pointer",
        fontFamily: "'Noto Sans SC', sans-serif",
        letterSpacing: "0.1em",
      }}
    >
      ← 返回
    </button>
  );
}
