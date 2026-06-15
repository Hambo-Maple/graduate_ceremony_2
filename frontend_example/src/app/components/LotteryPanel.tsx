import { useState, useEffect, useRef, useCallback } from "react";
import confetti from "canvas-confetti";

const DEFAULT_PARTICIPANTS = [
  "陈思远", "李梦琪", "王浩然", "张雨欣", "刘子豪",
  "赵雅婷", "孙明轩", "周晓彤", "吴嘉诚", "郑悦",
  "钱紫涵", "冯宇航", "沈静怡", "韩博文", "杨诗雨",
  "朱昊天", "秦欣桐", "褚天宇", "许晓洁", "闫逸飞",
  "贾思彤", "魏明远", "薛依然", "蒋子轩", "胡淑雅",
  "马俊杰", "林晨曦", "谢雨桐", "黄志远", "方乐天",
];

interface Props {
  onWinner?: (name: string) => void;
}

export function LotteryPanel({ onWinner }: Props) {
  const [participants, setParticipants] = useState<string[]>(DEFAULT_PARTICIPANTS);
  const [inputValue, setInputValue] = useState("");
  const [isSpinning, setIsSpinning] = useState(false);
  const [displayName, setDisplayName] = useState("？？？");
  const [winner, setWinner] = useState<string | null>(null);
  const [winners, setWinners] = useState<string[]>([]);
  const [showWinner, setShowWinner] = useState(false);
  const [excludeWinners, setExcludeWinners] = useState(true);
  const [drawCount, setDrawCount] = useState(1);
  const [multiWinners, setMultiWinners] = useState<string[]>([]);
  const spinRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const pool = excludeWinners ? participants.filter((p) => !winners.includes(p)) : participants;

  const fireConfetti = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const myConfetti = confetti.create(canvas, { resize: true, useWorker: true });
    myConfetti({
      particleCount: 180,
      spread: 100,
      startVelocity: 60,
      origin: { x: 0.5, y: 0.6 },
      colors: ["#c084fc", "#a855f7", "#7c3aed", "#f9a8d4", "#fbbf24", "#34d399", "#60a5fa"],
      shapes: ["circle", "square"],
      scalar: 1.1,
    });
    setTimeout(() => {
      myConfetti({
        particleCount: 80,
        spread: 60,
        origin: { x: 0.3, y: 0.5 },
        colors: ["#e879f9", "#818cf8", "#fb923c"],
      });
      myConfetti({
        particleCount: 80,
        spread: 60,
        origin: { x: 0.7, y: 0.5 },
        colors: ["#4ade80", "#f472b6", "#fde68a"],
      });
    }, 300);
  }, []);

  const startDraw = useCallback(() => {
    if (pool.length === 0 || isSpinning) return;
    const count = Math.min(drawCount, pool.length);

    setShowWinner(false);
    setWinner(null);
    setMultiWinners([]);
    setIsSpinning(true);

    let tick = 0;
    const maxTicks = 30 + Math.floor(Math.random() * 20);
    spinRef.current = setInterval(() => {
      tick++;
      const speed = tick < maxTicks * 0.6 ? 1 : tick < maxTicks * 0.8 ? 3 : 6;
      if (tick % speed === 0) {
        setDisplayName(pool[Math.floor(Math.random() * pool.length)]);
      }

      if (tick >= maxTicks) {
        if (spinRef.current) clearInterval(spinRef.current);
        setIsSpinning(false);

        const shuffled = [...pool].sort(() => Math.random() - 0.5);
        const drawn = shuffled.slice(0, count);
        setMultiWinners(drawn);
        setWinner(drawn[0]);
        setDisplayName(drawn[0]);
        setWinners((prev) => [...prev, ...drawn]);
        setShowWinner(true);
        onWinner?.(drawn[0]);
        fireConfetti();
      }
    }, 60);
  }, [pool, isSpinning, drawCount, fireConfetti, onWinner]);

  useEffect(() => () => { if (spinRef.current) clearInterval(spinRef.current); }, []);

  const addParticipant = () => {
    const names = inputValue.split(/[,，\n]/).map((n) => n.trim()).filter(Boolean);
    if (names.length) {
      setParticipants((prev) => [...prev, ...names.filter((n) => !prev.includes(n))]);
      setInputValue("");
    }
  };

  const removeParticipant = (name: string) => {
    setParticipants((prev) => prev.filter((p) => p !== name));
  };

  const resetWinners = () => {
    setWinners([]);
    setWinner(null);
    setMultiWinners([]);
    setShowWinner(false);
    setDisplayName("？？？");
  };

  return (
    <div className="relative w-full h-full flex gap-5 p-5" style={{ zIndex: 10 }}>
      {/* Canvas for confetti */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none"
        style={{ zIndex: 100, width: "100vw", height: "100vh" }}
      />

      {/* Left: Participants */}
      <div
        className="flex flex-col gap-3 w-72 flex-shrink-0"
        style={{
          background: "rgba(255,255,255,0.45)",
          backdropFilter: "blur(20px)",
          borderRadius: 20,
          border: "1px solid rgba(192,132,252,0.25)",
          padding: "20px",
          boxShadow: "0 8px 32px rgba(124,79,160,0.12)",
        }}
      >
        <h3
          style={{
            fontFamily: "'Noto Serif SC', serif",
            fontSize: 18,
            fontWeight: 700,
            color: "#5b2d8e",
            marginBottom: 4,
          }}
        >
          参与名单
          <span
            style={{
              marginLeft: 8,
              fontSize: 13,
              fontWeight: 400,
              color: "#9b72cc",
              fontFamily: "'Noto Sans SC', sans-serif",
            }}
          >
            共 {pool.length} 人
          </span>
        </h3>

        {/* Add participant */}
        <div className="flex gap-2">
          <input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addParticipant()}
            placeholder="添加姓名（逗号分隔）"
            style={{
              flex: 1,
              padding: "6px 10px",
              borderRadius: 10,
              border: "1px solid rgba(168,125,203,0.3)",
              background: "rgba(240,228,255,0.5)",
              fontSize: 13,
              color: "#3d1f6e",
              fontFamily: "'Noto Sans SC', sans-serif",
              outline: "none",
            }}
          />
          <button
            onClick={addParticipant}
            style={{
              padding: "6px 12px",
              borderRadius: 10,
              background: "linear-gradient(135deg, #9b59b6, #7c3aed)",
              color: "#fff",
              border: "none",
              cursor: "pointer",
              fontSize: 13,
              fontFamily: "'Noto Sans SC', sans-serif",
            }}
          >
            添加
          </button>
        </div>

        {/* Participant list */}
        <div
          className="flex-1 overflow-y-auto"
          style={{
            maxHeight: 320,
            scrollbarWidth: "thin",
            scrollbarColor: "rgba(168,125,203,0.3) transparent",
          }}
        >
          <div className="flex flex-wrap gap-2">
            {participants.map((name) => {
              const isWon = winners.includes(name);
              return (
                <div
                  key={name}
                  title="点击移除"
                  onClick={() => removeParticipant(name)}
                  style={{
                    padding: "3px 10px",
                    borderRadius: 20,
                    fontSize: 13,
                    cursor: "pointer",
                    fontFamily: "'Noto Sans SC', sans-serif",
                    transition: "all 0.2s",
                    background: isWon ? "rgba(168,125,203,0.15)" : "rgba(232,216,245,0.7)",
                    color: isWon ? "#aaa" : "#4a2a6e",
                    border: isWon ? "1px solid rgba(168,125,203,0.2)" : "1px solid rgba(168,125,203,0.35)",
                    textDecoration: isWon ? "line-through" : "none",
                    opacity: isWon ? 0.6 : 1,
                  }}
                >
                  {name}
                </div>
              );
            })}
          </div>
        </div>

        {/* Options */}
        <div className="flex flex-col gap-2 pt-2" style={{ borderTop: "1px solid rgba(168,125,203,0.2)" }}>
          <label
            className="flex items-center gap-2"
            style={{ fontSize: 13, color: "#7a5090", fontFamily: "'Noto Sans SC', sans-serif", cursor: "pointer" }}
          >
            <input
              type="checkbox"
              checked={excludeWinners}
              onChange={(e) => setExcludeWinners(e.target.checked)}
              style={{ accentColor: "#9b59b6" }}
            />
            已中奖者不参与
          </label>
          <div className="flex items-center gap-2">
            <span style={{ fontSize: 13, color: "#7a5090", fontFamily: "'Noto Sans SC', sans-serif" }}>抽取人数：</span>
            <input
              type="number"
              min={1}
              max={pool.length || 1}
              value={drawCount}
              onChange={(e) => setDrawCount(Math.max(1, parseInt(e.target.value) || 1))}
              style={{
                width: 50,
                padding: "3px 8px",
                borderRadius: 8,
                border: "1px solid rgba(168,125,203,0.3)",
                background: "rgba(240,228,255,0.5)",
                fontSize: 13,
                color: "#3d1f6e",
                fontFamily: "'Noto Sans SC', sans-serif",
                outline: "none",
                textAlign: "center",
              }}
            />
          </div>
        </div>
      </div>

      {/* Center: Main lottery display */}
      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        {/* Event title */}
        <div className="text-center">
          <p
            style={{
              fontFamily: "'Noto Sans SC', sans-serif",
              fontSize: 14,
              color: "rgba(91,45,142,0.7)",
              letterSpacing: "0.3em",
              marginBottom: 4,
            }}
          >
            2026"软工&统计"毕业晚会
          </p>
          <h1
            style={{
              fontFamily: "'Noto Serif SC', serif",
              fontSize: 38,
              fontWeight: 900,
              color: "#4a1d8e",
              letterSpacing: "0.15em",
              textShadow: "0 2px 20px rgba(150,100,220,0.3)",
              lineHeight: 1.2,
            }}
          >
            幸运抽奖
          </h1>
          <p
            style={{
              fontFamily: "'Noto Serif SC', serif",
              fontSize: 13,
              color: "rgba(130,80,180,0.6)",
              letterSpacing: "0.5em",
              marginTop: 4,
            }}
          >
            LUCKY DRAW
          </p>
        </div>

        {/* Spinner display */}
        <div
          style={{
            width: 320,
            height: 320,
            borderRadius: "50%",
            background: "linear-gradient(145deg, rgba(255,255,255,0.7), rgba(232,210,255,0.5))",
            backdropFilter: "blur(20px)",
            border: "3px solid rgba(192,132,252,0.4)",
            boxShadow: "0 0 60px rgba(168,85,247,0.25), inset 0 0 40px rgba(255,255,255,0.3)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            transition: "box-shadow 0.3s",
            ...(isSpinning && {
              boxShadow: "0 0 80px rgba(168,85,247,0.5), inset 0 0 40px rgba(255,255,255,0.3)",
              animation: "spin-glow 0.5s ease-in-out infinite alternate",
            }),
          }}
        >
          {/* Decorative rings */}
          <div
            style={{
              position: "absolute",
              inset: 12,
              borderRadius: "50%",
              border: "1px solid rgba(192,132,252,0.25)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 24,
              borderRadius: "50%",
              border: "1px dashed rgba(168,85,247,0.2)",
            }}
          />

          {/* Name display */}
          <div
            style={{
              fontFamily: "'Noto Serif SC', serif",
              fontSize: displayName.length > 4 ? 28 : 48,
              fontWeight: 900,
              color: isSpinning ? "#7c3aed" : showWinner ? "#5b0080" : "#9b72cc",
              textShadow: showWinner
                ? "0 0 30px rgba(168,85,247,0.6)"
                : isSpinning
                ? "0 0 20px rgba(124,58,237,0.4)"
                : "none",
              transition: "color 0.3s, font-size 0.1s",
              letterSpacing: "0.1em",
              textAlign: "center",
              padding: "0 20px",
            }}
          >
            {displayName}
          </div>

          {showWinner && multiWinners.length > 1 && (
            <div
              style={{
                position: "absolute",
                bottom: 60,
                display: "flex",
                gap: 6,
                flexWrap: "wrap",
                justifyContent: "center",
                padding: "0 30px",
              }}
            >
              {multiWinners.slice(1).map((name) => (
                <span
                  key={name}
                  style={{
                    fontSize: 13,
                    color: "#7c3aed",
                    background: "rgba(232,216,245,0.8)",
                    borderRadius: 20,
                    padding: "2px 10px",
                    fontFamily: "'Noto Sans SC', sans-serif",
                  }}
                >
                  {name}
                </span>
              ))}
            </div>
          )}

          {showWinner && (
            <div
              style={{
                position: "absolute",
                bottom: 40,
                fontSize: 22,
                animation: "bounce-emoji 0.6s ease-in-out infinite alternate",
              }}
            >
              🎉
            </div>
          )}
        </div>

        {/* Draw button */}
        <button
          onClick={startDraw}
          disabled={isSpinning || pool.length === 0}
          style={{
            padding: "14px 60px",
            borderRadius: 50,
            fontSize: 20,
            fontFamily: "'Noto Serif SC', serif",
            fontWeight: 700,
            letterSpacing: "0.2em",
            cursor: isSpinning || pool.length === 0 ? "not-allowed" : "pointer",
            border: "none",
            background:
              isSpinning || pool.length === 0
                ? "rgba(200,180,220,0.5)"
                : "linear-gradient(135deg, #9b59b6 0%, #7c3aed 50%, #a855f7 100%)",
            color: isSpinning || pool.length === 0 ? "#bbb" : "#fff",
            boxShadow: isSpinning || pool.length === 0 ? "none" : "0 8px 32px rgba(124,79,160,0.45)",
            transition: "all 0.3s",
            transform: isSpinning ? "scale(0.97)" : "scale(1)",
          }}
        >
          {pool.length === 0 ? "参与人数不足" : isSpinning ? "抽取中..." : "开始抽奖"}
        </button>

        {/* Reset button */}
        {winners.length > 0 && !isSpinning && (
          <button
            onClick={resetWinners}
            style={{
              fontSize: 13,
              color: "#9b72cc",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: "'Noto Sans SC', sans-serif",
              textDecoration: "underline",
              opacity: 0.7,
            }}
          >
            重置抽奖记录
          </button>
        )}
      </div>

      {/* Right: Winners history */}
      <div
        className="flex flex-col gap-3 w-64 flex-shrink-0"
        style={{
          background: "rgba(255,255,255,0.45)",
          backdropFilter: "blur(20px)",
          borderRadius: 20,
          border: "1px solid rgba(192,132,252,0.25)",
          padding: "20px",
          boxShadow: "0 8px 32px rgba(124,79,160,0.12)",
        }}
      >
        <h3
          style={{
            fontFamily: "'Noto Serif SC', serif",
            fontSize: 18,
            fontWeight: 700,
            color: "#5b2d8e",
            marginBottom: 4,
          }}
        >
          中奖名单
          <span
            style={{
              marginLeft: 8,
              fontSize: 13,
              fontWeight: 400,
              color: "#9b72cc",
              fontFamily: "'Noto Sans SC', sans-serif",
            }}
          >
            {winners.length} 位
          </span>
        </h3>

        {winners.length === 0 ? (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "rgba(168,125,203,0.5)",
              fontSize: 14,
              fontFamily: "'Noto Sans SC', sans-serif",
              gap: 8,
            }}
          >
            <div style={{ fontSize: 40 }}>🎁</div>
            <span>期待你的名字出现</span>
          </div>
        ) : (
          <div
            className="flex-1 overflow-y-auto flex flex-col gap-2"
            style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(168,125,203,0.3) transparent" }}
          >
            {[...winners].reverse().map((name, i) => {
              const globalIndex = winners.length - 1 - i;
              return (
                <div
                  key={`${name}-${globalIndex}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 12px",
                    borderRadius: 12,
                    background:
                      globalIndex === winners.length - 1
                        ? "linear-gradient(135deg, rgba(168,85,247,0.15), rgba(192,132,252,0.1))"
                        : "rgba(232,216,245,0.4)",
                    border:
                      globalIndex === winners.length - 1
                        ? "1px solid rgba(168,85,247,0.3)"
                        : "1px solid rgba(168,125,203,0.15)",
                    animation: globalIndex === winners.length - 1 ? "fade-in 0.5s ease" : "none",
                  }}
                >
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                      background:
                        globalIndex === winners.length - 1
                          ? "linear-gradient(135deg, #9b59b6, #7c3aed)"
                          : "rgba(168,125,203,0.3)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      color: "#fff",
                      fontWeight: 700,
                      fontFamily: "'Noto Sans SC', sans-serif",
                      flexShrink: 0,
                    }}
                  >
                    {globalIndex + 1}
                  </div>
                  <span
                    style={{
                      fontFamily: "'Noto Sans SC', sans-serif",
                      fontSize: 15,
                      color: globalIndex === winners.length - 1 ? "#4a1d8e" : "#6a4090",
                      fontWeight: globalIndex === winners.length - 1 ? 700 : 400,
                    }}
                  >
                    {name}
                  </span>
                  {globalIndex === winners.length - 1 && (
                    <span style={{ marginLeft: "auto", fontSize: 16 }}>🌸</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin-glow {
          from { box-shadow: 0 0 60px rgba(168,85,247,0.4), inset 0 0 40px rgba(255,255,255,0.3); }
          to   { box-shadow: 0 0 100px rgba(168,85,247,0.7), inset 0 0 60px rgba(255,255,255,0.4); }
        }
        @keyframes bounce-emoji {
          from { transform: translateY(0); }
          to   { transform: translateY(-6px); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
