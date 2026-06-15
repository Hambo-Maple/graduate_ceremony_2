import { useState, useRef, useCallback, useEffect } from "react";
import confetti from "canvas-confetti";
import { FloralBackground } from "../components/FloralBackground";
import { BarrageLayer, BarrageMsg } from "../components/BarrageLayer";
import { useChannel, ChannelMessage } from "../hooks/useChannel";

const PRIZE_POOL_DEFAULT = [
  "陈思远", "李梦琪", "王浩然", "张雨欣", "刘子豪",
  "赵雅婷", "孙明轩", "周晓彤", "吴嘉诚", "郑悦",
  "钱紫涵", "冯宇航", "沈静怡", "韩博文", "杨诗雨",
  "朱昊天", "秦欣桐", "褚天宇", "许晓洁", "闫逸飞",
  "贾思彤", "魏明远", "薛依然", "蒋子轩", "胡淑雅",
];

type Phase = "idle" | "spinning" | "winner";

export default function BigScreen() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Barrage state
  const [barrages, setBarrages] = useState<BarrageMsg[]>([]);

  // Lottery state
  const [pool, setPool] = useState<string[]>(PRIZE_POOL_DEFAULT);
  const [drawn, setDrawn] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [spinName, setSpinName] = useState("？？？");
  const [winners, setWinners] = useState<string[]>([]);
  const [latestWinners, setLatestWinners] = useState<string[]>([]);
  const spinRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Clock
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const remaining = pool.filter((p) => !drawn.includes(p));

  const fireConfetti = useCallback(() => {
    if (!canvasRef.current) return;
    const c = confetti.create(canvasRef.current, { resize: true, useWorker: true });
    c({ particleCount: 220, spread: 120, startVelocity: 70, origin: { x: 0.5, y: 0.65 }, colors: ["#c084fc", "#a855f7", "#7c3aed", "#f9a8d4", "#fbbf24", "#34d399", "#60a5fa"] });
    setTimeout(() => {
      c({ particleCount: 100, spread: 70, origin: { x: 0.25, y: 0.5 }, colors: ["#e879f9", "#818cf8", "#fb923c"] });
      c({ particleCount: 100, spread: 70, origin: { x: 0.75, y: 0.5 }, colors: ["#4ade80", "#f472b6", "#fde68a"] });
    }, 350);
  }, []);

  const startDraw = useCallback((count = 1) => {
    if (remaining.length === 0 || phase === "spinning") return;
    setPhase("spinning");
    setLatestWinners([]);
    let tick = 0;
    const maxTicks = 40 + Math.floor(Math.random() * 20);
    spinRef.current = setInterval(() => {
      tick++;
      const slowFactor = tick > maxTicks * 0.65 ? (tick > maxTicks * 0.85 ? 5 : 3) : 1;
      if (tick % slowFactor === 0) {
        setSpinName(remaining[Math.floor(Math.random() * remaining.length)]);
      }
      if (tick >= maxTicks) {
        clearInterval(spinRef.current!);
        const shuffled = [...remaining].sort(() => Math.random() - 0.5);
        const w = shuffled.slice(0, Math.min(count, remaining.length));
        setLatestWinners(w);
        setWinners((p) => [...p, ...w]);
        setDrawn((p) => [...p, ...w]);
        setSpinName(w[0]);
        setPhase("winner");
        fireConfetti();
        // broadcast
        send({ type: "lottery_winner", winners: w });
      }
    }, 55);
  }, [remaining, phase, fireConfetti]);

  useEffect(() => () => { if (spinRef.current) clearInterval(spinRef.current); }, []);

  const resetLottery = () => {
    setDrawn([]);
    setWinners([]);
    setLatestWinners([]);
    setPhase("idle");
    setSpinName("？？？");
    send({ type: "lottery_reset" });
  };

  // Channel
  const onMsg = useCallback((msg: ChannelMessage) => {
    if (msg.type === "barrage") {
      setBarrages((prev) => [...prev, msg]);
    }
    if (msg.type === "join_lottery") {
      setPool((prev) => prev.includes(msg.name) ? prev : [...prev, msg.name]);
    }
    if (msg.type === "lottery_start") {
      startDraw(1);
    }
  }, [startDraw]);

  const { send } = useChannel(onMsg);

  const fmt = (d: Date) =>
    d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

  return (
    <div ref={containerRef} className="relative w-screen h-screen overflow-hidden" style={{ fontFamily: "'Noto Sans SC', sans-serif" }}>
      <FloralBackground dim />
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 200, width: "100vw", height: "100vh" }} />

      {/* Barrage layer */}
      <BarrageLayer incoming={barrages} containerRef={containerRef} />

      {/* ── Top bar ── */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center justify-between px-8"
        style={{
          height: 68,
          zIndex: 20,
          background: "linear-gradient(to bottom, rgba(180,140,240,0.38) 0%, transparent 100%)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid rgba(192,132,252,0.2)",
        }}
      >
        {/* Left: event info */}
        <div className="flex items-center gap-4">
          <div style={{ width: 42, height: 42, borderRadius: "50%", background: "linear-gradient(135deg,#9b59b6,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 16px rgba(124,79,160,0.5)" }}>
            <span style={{ color: "#fff", fontSize: 18 }}>🎓</span>
          </div>
          <div>
            <div style={{ fontSize: 13, color: "rgba(91,45,142,0.75)", letterSpacing: "0.25em" }}>2026 · 软工&统计</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#3d1a6e", fontFamily: "'Noto Serif SC', serif", letterSpacing: "0.12em" }}>见夏如晡 · 毕业晚会</div>
          </div>
        </div>

        {/* Center: big title */}
        <div className="text-center">
          <span style={{ fontSize: 22, fontWeight: 900, color: "#4a1d8e", fontFamily: "'Noto Serif SC', serif", letterSpacing: "0.4em", textShadow: "0 2px 16px rgba(150,100,220,0.3)" }}>
            幸 运 抽 奖
          </span>
          <span style={{ marginLeft: 16, fontSize: 11, color: "rgba(120,80,180,0.6)", letterSpacing: "0.3em" }}>LUCKY DRAW</span>
        </div>

        {/* Right: clock + stats */}
        <div className="text-right flex items-center gap-6">
          <div>
            <div style={{ fontSize: 11, color: "rgba(100,60,160,0.65)", letterSpacing: "0.2em" }}>参与人数</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#5b2d8e" }}>{pool.length}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: "rgba(100,60,160,0.65)", letterSpacing: "0.2em" }}>中奖人数</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#5b2d8e" }}>{winners.length}</div>
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, color: "#4a1d8e", fontFamily: "monospace", letterSpacing: "0.1em" }}>
            {fmt(time)}
          </div>
        </div>
      </div>

      {/* ── Center lottery display ── */}
      <div
        className="absolute flex flex-col items-center justify-center"
        style={{
          top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 30,
        }}
      >
        {/* Glow ring */}
        <div style={{
          width: 340, height: 340,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.22)",
          backdropFilter: "blur(24px)",
          border: "2px solid rgba(192,132,252,0.45)",
          boxShadow: phase === "spinning"
            ? "0 0 80px rgba(168,85,247,0.65), 0 0 160px rgba(168,85,247,0.3), inset 0 0 60px rgba(255,255,255,0.2)"
            : phase === "winner"
            ? "0 0 100px rgba(168,85,247,0.8), 0 0 200px rgba(168,85,247,0.4)"
            : "0 0 40px rgba(168,85,247,0.2), inset 0 0 40px rgba(255,255,255,0.15)",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          position: "relative",
          transition: "box-shadow 0.4s ease",
        }}>
          {/* Inner rings */}
          <div style={{ position: "absolute", inset: 14, borderRadius: "50%", border: "1px solid rgba(192,132,252,0.22)" }} />
          <div style={{ position: "absolute", inset: 28, borderRadius: "50%", border: "1px dashed rgba(168,85,247,0.18)" }} />

          {/* Phase label */}
          <div style={{ fontSize: 11, letterSpacing: "0.35em", color: "rgba(124,58,237,0.6)", marginBottom: 6, fontWeight: 500 }}>
            {phase === "idle" ? "等待开奖" : phase === "spinning" ? "抽取中..." : "恭喜中奖"}
          </div>

          {/* Main name */}
          <div style={{
            fontFamily: "'Noto Serif SC', serif",
            fontSize: spinName.length > 4 ? 32 : 54,
            fontWeight: 900,
            color: phase === "winner" ? "#4a0080" : phase === "spinning" ? "#7c3aed" : "#9b72cc",
            textShadow: phase === "winner"
              ? "0 0 40px rgba(168,85,247,0.7), 0 4px 20px rgba(100,0,200,0.3)"
              : phase === "spinning"
              ? "0 0 24px rgba(124,58,237,0.5)"
              : "none",
            transition: "color 0.2s",
            letterSpacing: "0.12em",
            textAlign: "center",
            padding: "0 24px",
            lineHeight: 1.15,
          }}>
            {spinName}
          </div>

          {/* Multi-winner sub names */}
          {phase === "winner" && latestWinners.length > 1 && (
            <div className="flex flex-wrap gap-2 justify-center mt-3" style={{ padding: "0 32px" }}>
              {latestWinners.slice(1).map((n) => (
                <span key={n} style={{ fontSize: 14, color: "#7c3aed", background: "rgba(232,216,245,0.8)", borderRadius: 20, padding: "2px 12px", fontFamily: "'Noto Sans SC', sans-serif" }}>{n}</span>
              ))}
            </div>
          )}

          {/* Emoji celebration */}
          {phase === "winner" && (
            <div style={{ position: "absolute", bottom: 44, fontSize: 26, animation: "bounce 0.7s ease-in-out infinite alternate" }}>🌸</div>
          )}
        </div>
      </div>

      {/* ── Winner overlay banner ── */}
      {phase === "winner" && latestWinners.length > 0 && (
        <div
          className="absolute left-1/2"
          style={{
            top: "calc(50% + 195px)",
            transform: "translateX(-50%)",
            zIndex: 40,
            textAlign: "center",
            animation: "fadeSlideUp 0.5s ease",
          }}
        >
          <div style={{
            background: "linear-gradient(135deg, rgba(124,58,237,0.85), rgba(168,85,247,0.75))",
            backdropFilter: "blur(16px)",
            borderRadius: 40,
            padding: "10px 40px",
            border: "1px solid rgba(255,255,255,0.3)",
            boxShadow: "0 8px 40px rgba(124,58,237,0.4)",
          }}>
            <span style={{ color: "#fff", fontSize: 18, fontFamily: "'Noto Serif SC', serif", fontWeight: 700, letterSpacing: "0.2em" }}>
              🎉 {latestWinners.join("、")} 恭喜中奖！
            </span>
          </div>
        </div>
      )}

      {/* ── Bottom control bar ── */}
      <div
        className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-8"
        style={{
          height: 72,
          zIndex: 20,
          background: "linear-gradient(to top, rgba(180,140,240,0.4) 0%, transparent 100%)",
          backdropFilter: "blur(8px)",
          borderTop: "1px solid rgba(192,132,252,0.2)",
        }}
      >
        {/* Left: winner history */}
        <div className="flex items-center gap-3" style={{ flex: 1, overflow: "hidden" }}>
          <span style={{ fontSize: 12, color: "rgba(91,45,142,0.65)", letterSpacing: "0.2em", flexShrink: 0 }}>中奖名单</span>
          <div className="flex gap-2 overflow-hidden" style={{ maxWidth: 600 }}>
            {winners.length === 0
              ? <span style={{ fontSize: 13, color: "rgba(130,90,180,0.5)" }}>暂无中奖者</span>
              : [...winners].reverse().slice(0, 12).map((n, i) => (
                <span key={n + i} style={{
                  fontSize: 13, color: "#5b2d8e",
                  background: "rgba(232,216,245,0.7)",
                  border: "1px solid rgba(168,125,203,0.3)",
                  borderRadius: 20, padding: "2px 12px",
                  fontFamily: "'Noto Sans SC', sans-serif",
                  whiteSpace: "nowrap",
                }}>🌸 {n}</span>
              ))}
          </div>
        </div>

        {/* Center: draw button */}
        <div className="flex items-center gap-4">
          {phase === "winner" && (
            <button
              onClick={() => setPhase("idle")}
              style={{
                padding: "10px 28px", borderRadius: 30,
                background: "rgba(232,216,245,0.7)",
                border: "1px solid rgba(168,125,203,0.4)",
                color: "#7c3aed", fontSize: 15,
                fontFamily: "'Noto Sans SC', sans-serif",
                cursor: "pointer",
              }}
            >
              继续
            </button>
          )}
          <button
            onClick={() => phase === "idle" ? startDraw(1) : undefined}
            disabled={phase === "spinning" || remaining.length === 0}
            style={{
              padding: "12px 48px", borderRadius: 36,
              fontSize: 18, fontFamily: "'Noto Serif SC', serif",
              fontWeight: 700, letterSpacing: "0.25em",
              cursor: phase === "spinning" || remaining.length === 0 ? "not-allowed" : "pointer",
              border: "none",
              background: phase === "spinning" || remaining.length === 0
                ? "rgba(200,180,220,0.45)"
                : "linear-gradient(135deg, #9b59b6, #7c3aed, #a855f7)",
              color: phase === "spinning" || remaining.length === 0 ? "#bbb" : "#fff",
              boxShadow: phase === "spinning" || remaining.length === 0
                ? "none"
                : "0 6px 28px rgba(124,79,160,0.5)",
              transition: "all 0.3s",
            }}
          >
            {remaining.length === 0 ? "已全部抽完" : phase === "spinning" ? "抽取中..." : phase === "winner" ? "再抽一次" : "开 始 抽 奖"}
          </button>
          <button
            onClick={resetLottery}
            style={{
              padding: "10px 20px", borderRadius: 30,
              background: "rgba(255,255,255,0.25)",
              border: "1px solid rgba(168,125,203,0.35)",
              color: "#9b72cc", fontSize: 13,
              fontFamily: "'Noto Sans SC', sans-serif",
              cursor: "pointer",
            }}
          >
            重置
          </button>
        </div>

        {/* Right: scan hint */}
        <div className="flex items-center gap-3" style={{ flex: 1, justifyContent: "flex-end" }}>
          <div className="text-right">
            <div style={{ fontSize: 11, color: "rgba(91,45,142,0.65)", letterSpacing: "0.2em" }}>扫码发送弹幕</div>
            <div style={{ fontSize: 11, color: "rgba(130,90,180,0.55)", letterSpacing: "0.15em" }}>参与幸运抽奖</div>
          </div>
          {/* QR placeholder */}
          <div style={{
            width: 48, height: 48, borderRadius: 10,
            background: "rgba(255,255,255,0.6)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(192,132,252,0.35)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 24,
          }}>
            📱
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce { from { transform: translateY(0); } to { transform: translateY(-10px); } }
        @keyframes fadeSlideUp { from { opacity: 0; transform: translateX(-50%) translateY(20px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
      `}</style>
    </div>
  );
}
