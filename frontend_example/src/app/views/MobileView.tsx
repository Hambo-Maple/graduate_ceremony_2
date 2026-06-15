import { useState, useEffect, useRef } from "react";
import { useChannel, ChannelMessage } from "../hooks/useChannel";

const COLORS = [
  { label: "紫", value: "#9b59b6" },
  { label: "蓝", value: "#3b82f6" },
  { label: "粉", value: "#ec4899" },
  { label: "橙", value: "#f97316" },
  { label: "绿", value: "#10b981" },
  { label: "红", value: "#ef4444" },
  { label: "金", value: "#f59e0b" },
  { label: "青", value: "#06b6d4" },
];

let msgId = 1;

function uid() { return `m-${Date.now()}-${msgId++}`; }

export default function MobileView() {
  const [name, setName] = useState(() => localStorage.getItem("barrage_name") ?? "");
  const [text, setText] = useState("");
  const [color, setColor] = useState(COLORS[0].value);
  const [joinLottery, setJoinLottery] = useState(false);
  const [joined, setJoined] = useState(false);
  const [sent, setSent] = useState<{ text: string; color: string }[]>([]);
  const [flash, setFlash] = useState<"sent" | "joined" | null>(null);
  const [winnerNotice, setWinnerNotice] = useState<string[] | null>(null);
  const [isWinner, setIsWinner] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { localStorage.setItem("barrage_name", name); }, [name]);

  const { send } = useChannel((msg: ChannelMessage) => {
    if (msg.type === "lottery_winner") {
      setWinnerNotice(msg.winners);
      if (name && msg.winners.includes(name)) setIsWinner(true);
    }
    if (msg.type === "lottery_reset") {
      setJoined(false);
      setWinnerNotice(null);
      setIsWinner(false);
    }
  });

  const handleSend = () => {
    if (!name.trim() || !text.trim()) return;
    const avatarLetter = name.trim()[0];
    send({ type: "barrage", id: uid(), name: name.trim(), text: text.trim(), color, avatarLetter });
    setSent((p) => [{ text: text.trim(), color }, ...p.slice(0, 9)]);
    setText("");
    setFlash("sent");
    setTimeout(() => setFlash(null), 1400);
    textRef.current?.focus();
  };

  const handleJoin = () => {
    if (!name.trim() || joined) return;
    send({ type: "join_lottery", id: uid(), name: name.trim() });
    setJoined(true);
    setFlash("joined");
    setTimeout(() => setFlash(null), 1400);
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        fontFamily: "'Noto Sans SC', sans-serif",
        background: "linear-gradient(160deg, #ede4f8 0%, #ddd0f4 30%, #cebcec 60%, #e8d8f8 100%)",
        maxWidth: 480,
        margin: "0 auto",
      }}
    >
      {/* ── Header ── */}
      <div
        style={{
          background: "linear-gradient(135deg, rgba(124,58,237,0.88), rgba(168,85,247,0.8))",
          backdropFilter: "blur(16px)",
          padding: "28px 24px 22px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Decorative circles */}
        <div style={{ position: "absolute", width: 140, height: 140, borderRadius: "50%", background: "rgba(255,255,255,0.08)", top: -40, right: -30 }} />
        <div style={{ position: "absolute", width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.06)", bottom: -20, left: 20 }} />

        <div style={{ position: "relative" }}>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", letterSpacing: "0.3em", marginBottom: 4 }}>2026 · 软工 & 统计</p>
          <h1 style={{ fontFamily: "'Noto Serif SC', serif", fontSize: 26, fontWeight: 900, color: "#fff", letterSpacing: "0.12em", lineHeight: 1.2, marginBottom: 2 }}>
            见夏如晡
          </h1>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", letterSpacing: "0.25em" }}>毕业晚会弹幕互动</p>
        </div>

        {/* Hydrangea accent */}
        <div style={{ position: "absolute", right: 16, top: 12, opacity: 0.5 }}>
          <svg width="70" height="65" viewBox="0 0 70 65">
            {[[30,28],[48,18],[58,35],[18,35],[38,50],[55,50]].map(([cx,cy],i)=>(
              <g key={i}>
                {[0,72,144,216,288].map((a,j)=>(
                  <ellipse key={j}
                    cx={cx+Math.cos(a*Math.PI/180)*7} cy={cy+Math.sin(a*Math.PI/180)*7}
                    rx="5" ry="3.5" fill="#fff"
                    transform={`rotate(${a} ${cx+Math.cos(a*Math.PI/180)*7} ${cy+Math.sin(a*Math.PI/180)*7})`} opacity="0.8"/>
                ))}
                <circle cx={cx} cy={cy} r="3" fill="rgba(255,255,255,0.9)"/>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* ── Winner notice ── */}
      {winnerNotice && (
        <div style={{
          background: isWinner
            ? "linear-gradient(135deg, rgba(124,58,237,0.92), rgba(168,85,247,0.88))"
            : "rgba(255,255,255,0.7)",
          backdropFilter: "blur(12px)",
          margin: "12px 16px 0",
          borderRadius: 16,
          padding: "14px 18px",
          border: isWinner ? "none" : "1px solid rgba(192,132,252,0.3)",
          boxShadow: isWinner ? "0 8px 32px rgba(124,58,237,0.4)" : "none",
          animation: "fadeIn 0.4s ease",
        }}>
          {isWinner ? (
            <div className="text-center">
              <div style={{ fontSize: 32, marginBottom: 4 }}>🎉</div>
              <div style={{ fontFamily: "'Noto Serif SC', serif", fontSize: 20, fontWeight: 900, color: "#fff", letterSpacing: "0.15em" }}>恭喜你中奖了！</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.8)", marginTop: 4 }}>请到舞台前领取奖品 🌸</div>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 12, color: "#7c3aed", letterSpacing: "0.2em", marginBottom: 4 }}>🎊 本轮中奖名单</div>
              <div style={{ fontSize: 16, color: "#4a1d8e", fontWeight: 700 }}>{winnerNotice.join("、")}</div>
            </div>
          )}
        </div>
      )}

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col gap-4 p-4">

        {/* Name card */}
        <Card title="我的信息">
          <div>
            <label style={{ fontSize: 12, color: "#7a5090", letterSpacing: "0.15em", display: "block", marginBottom: 6 }}>你的姓名</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="请输入姓名，将显示在弹幕上"
              style={inputStyle}
            />
          </div>
        </Card>

        {/* Barrage card */}
        <Card title="发送弹幕">
          {/* Color picker */}
          <div>
            <label style={{ fontSize: 12, color: "#7a5090", letterSpacing: "0.15em", display: "block", marginBottom: 8 }}>弹幕颜色</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setColor(c.value)}
                  style={{
                    width: 34, height: 34, borderRadius: "50%",
                    background: c.value,
                    border: color === c.value ? "3px solid rgba(255,255,255,0.9)" : "2px solid rgba(255,255,255,0.4)",
                    cursor: "pointer",
                    boxShadow: color === c.value ? `0 0 0 3px ${c.value}88, 0 4px 12px ${c.value}66` : "0 2px 6px rgba(0,0,0,0.15)",
                    transition: "all 0.2s",
                    transform: color === c.value ? "scale(1.15)" : "scale(1)",
                  }}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          {/* Message input */}
          <div>
            <label style={{ fontSize: 12, color: "#7a5090", letterSpacing: "0.15em", display: "block", marginBottom: 6 }}>弹幕内容</label>
            <textarea
              ref={textRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="说点什么吧... (Enter 发送)"
              rows={3}
              maxLength={60}
              style={{ ...inputStyle, resize: "none", lineHeight: 1.6 }}
            />
            <div style={{ fontSize: 11, color: "rgba(130,90,180,0.55)", textAlign: "right", marginTop: 3 }}>{text.length}/60</div>
          </div>

          {/* Preview */}
          {text && name && (
            <div style={{ padding: "8px 14px", borderRadius: 24, background: "rgba(255,255,255,0.4)", border: `1px solid ${color}44`, display: "inline-flex", alignItems: "center", gap: 8, maxWidth: "100%" }}>
              <div style={{ width: 24, height: 24, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#fff", fontWeight: 700, flexShrink: 0 }}>{name[0]}</div>
              <span style={{ fontSize: 13, color: color }}><span style={{ opacity: 0.7 }}>{name}：</span>{text}</span>
            </div>
          )}

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={!name.trim() || !text.trim()}
            style={{
              width: "100%", padding: "13px", borderRadius: 14,
              background: !name.trim() || !text.trim()
                ? "rgba(200,180,220,0.4)"
                : "linear-gradient(135deg, #9b59b6, #7c3aed)",
              color: !name.trim() || !text.trim() ? "#bbb" : "#fff",
              border: "none", fontSize: 16, fontWeight: 700,
              fontFamily: "'Noto Serif SC', serif", letterSpacing: "0.2em",
              cursor: !name.trim() || !text.trim() ? "not-allowed" : "pointer",
              boxShadow: !name.trim() || !text.trim() ? "none" : "0 6px 24px rgba(124,79,160,0.45)",
              transition: "all 0.25s",
              position: "relative", overflow: "hidden",
            }}
          >
            {flash === "sent" ? "✓ 已发送！" : "发 射 弹 幕 🚀"}
          </button>
        </Card>

        {/* Lottery card */}
        <Card title="参与抽奖">
          <div style={{ fontSize: 13, color: "#7a5090", lineHeight: 1.7 }}>
            点击下方按钮将你的名字加入本次抽奖池，大屏抽中时会有提示 🎁
          </div>

          {joined ? (
            <div style={{
              padding: "14px 20px", borderRadius: 14,
              background: "linear-gradient(135deg, rgba(124,58,237,0.12), rgba(168,85,247,0.08))",
              border: "1px solid rgba(124,58,237,0.3)",
              display: "flex", alignItems: "center", gap: 10,
            }}>
              <span style={{ fontSize: 22 }}>✅</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#5b2d8e" }}>已报名成功！</div>
                <div style={{ fontSize: 12, color: "#9b72cc" }}>祝你好运，期待你中奖 🌸</div>
              </div>
            </div>
          ) : (
            <button
              onClick={handleJoin}
              disabled={!name.trim()}
              style={{
                width: "100%", padding: "13px", borderRadius: 14,
                background: !name.trim()
                  ? "rgba(200,180,220,0.4)"
                  : "linear-gradient(135deg, rgba(168,85,247,0.85), rgba(124,58,237,0.9))",
                color: !name.trim() ? "#bbb" : "#fff",
                border: !name.trim() ? "none" : "1px solid rgba(255,255,255,0.25)",
                fontSize: 16, fontWeight: 700,
                fontFamily: "'Noto Serif SC', serif", letterSpacing: "0.2em",
                cursor: !name.trim() ? "not-allowed" : "pointer",
                boxShadow: !name.trim() ? "none" : "0 6px 24px rgba(124,79,160,0.35)",
                transition: "all 0.25s",
              }}
            >
              {flash === "joined" ? "✓ 报名成功！" : "我 要 参 与 抽 奖 🎟️"}
            </button>
          )}
        </Card>

        {/* Recent sent */}
        {sent.length > 0 && (
          <Card title="我的弹幕">
            <div className="flex flex-col gap-2">
              {sent.map((s, i) => (
                <div key={i} style={{
                  padding: "6px 14px", borderRadius: 20,
                  background: "rgba(255,255,255,0.35)",
                  border: `1px solid ${s.color}33`,
                  fontSize: 13, color: s.color,
                  display: "flex", alignItems: "center", gap: 6,
                }}>
                  <span style={{ opacity: 0.6, fontSize: 10 }}>已发</span>
                  {s.text}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Footer */}
        <div style={{ textAlign: "center", padding: "8px 0 20px", fontSize: 11, color: "rgba(130,90,180,0.5)", letterSpacing: "0.2em" }}>
          青春不散场 · HAPPY GRADUATION 🌸
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
      `}</style>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.55)",
      backdropFilter: "blur(20px)",
      borderRadius: 20,
      border: "1px solid rgba(192,132,252,0.22)",
      padding: "18px 18px",
      boxShadow: "0 4px 24px rgba(124,79,160,0.08)",
      display: "flex", flexDirection: "column", gap: 14,
    }}>
      <h3 style={{
        fontFamily: "'Noto Serif SC', serif", fontSize: 15,
        fontWeight: 700, color: "#5b2d8e",
        borderBottom: "1px solid rgba(192,132,252,0.2)",
        paddingBottom: 10, margin: 0,
        letterSpacing: "0.1em",
      }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: 12,
  border: "1px solid rgba(168,125,203,0.3)",
  background: "rgba(240,228,255,0.45)",
  fontSize: 15,
  color: "#3d1f6e",
  fontFamily: "'Noto Sans SC', sans-serif",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.2s",
};
