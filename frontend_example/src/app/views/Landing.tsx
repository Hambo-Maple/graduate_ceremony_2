import { FloralBackground } from "../components/FloralBackground";

export default function Landing({ onSelect }: { onSelect: (view: "screen" | "mobile") => void }) {
  return (
    <div className="relative w-screen h-screen flex flex-col items-center justify-center overflow-hidden">
      <FloralBackground />

      <div className="relative flex flex-col items-center gap-8" style={{ zIndex: 10 }}>
        {/* Title block */}
        <div className="text-center">
          <p style={{ fontSize: 12, color: "rgba(91,45,142,0.7)", letterSpacing: "0.4em", marginBottom: 8, fontFamily: "'Noto Sans SC', sans-serif" }}>
            2026 · 软工 & 统计 · 毕业晚会
          </p>
          <h1 style={{ fontFamily: "'Noto Serif SC', serif", fontSize: 52, fontWeight: 900, color: "#4a1d8e", letterSpacing: "0.18em", textShadow: "0 4px 24px rgba(150,100,220,0.25)", lineHeight: 1.15, marginBottom: 6 }}>
            见夏如晡
          </h1>
          <p style={{ fontFamily: "'Noto Serif SC', serif", fontSize: 20, color: "rgba(100,50,160,0.75)", letterSpacing: "0.35em" }}>
            青春不散场
          </p>
        </div>

        {/* Divider with florals */}
        <div className="flex items-center gap-4">
          <div style={{ width: 80, height: 1, background: "linear-gradient(to right, transparent, rgba(168,85,247,0.5))" }} />
          <span style={{ fontSize: 20, color: "#c084fc" }}>🌸</span>
          <span style={{ fontSize: 13, color: "rgba(130,80,180,0.65)", letterSpacing: "0.3em", fontFamily: "'Noto Sans SC', sans-serif" }}>选择入口</span>
          <span style={{ fontSize: 20, color: "#c084fc" }}>🌸</span>
          <div style={{ width: 80, height: 1, background: "linear-gradient(to left, transparent, rgba(168,85,247,0.5))" }} />
        </div>

        {/* Mode cards */}
        <div className="flex gap-6">
          <ModeCard
            icon="🖥️"
            title="投影大屏"
            subtitle="弹幕展示 · 抽奖控制"
            desc="连接到大屏幕投影，展示滚动弹幕和抽奖动画"
            accent="#7c3aed"
            onClick={() => onSelect("screen")}
          />
          <ModeCard
            icon="📱"
            title="手机端"
            subtitle="发送弹幕 · 参与抽奖"
            desc="用手机发送弹幕消息，报名参与现场幸运抽奖"
            accent="#a855f7"
            onClick={() => onSelect("mobile")}
          />
        </div>

        <p style={{ fontSize: 12, color: "rgba(130,90,180,0.5)", letterSpacing: "0.2em", fontFamily: "'Noto Sans SC', sans-serif" }}>
          HAPPY GRADUATION · 6月17日 · 18:30 · 思群堂
        </p>
      </div>
    </div>
  );
}

function ModeCard({ icon, title, subtitle, desc, accent, onClick }: {
  icon: string; title: string; subtitle: string; desc: string; accent: string; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 220,
        padding: "28px 24px",
        borderRadius: 24,
        background: "rgba(255,255,255,0.5)",
        backdropFilter: "blur(24px)",
        border: `1px solid ${accent}33`,
        boxShadow: `0 8px 40px rgba(124,79,160,0.12), 0 0 0 1px ${accent}18`,
        cursor: "pointer",
        textAlign: "center",
        transition: "all 0.25s ease",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.transform = "translateY(-6px)";
        el.style.boxShadow = `0 16px 48px rgba(124,79,160,0.22), 0 0 0 2px ${accent}44`;
        el.style.background = "rgba(255,255,255,0.65)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.transform = "translateY(0)";
        el.style.boxShadow = `0 8px 40px rgba(124,79,160,0.12), 0 0 0 1px ${accent}18`;
        el.style.background = "rgba(255,255,255,0.5)";
      }}
    >
      <div style={{
        width: 64, height: 64, borderRadius: "50%",
        background: `linear-gradient(135deg, ${accent}22, ${accent}44)`,
        border: `1.5px solid ${accent}55`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 28,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontFamily: "'Noto Serif SC', serif", fontSize: 20, fontWeight: 700, color: "#3d1a6e", letterSpacing: "0.1em" }}>{title}</div>
        <div style={{ fontSize: 11, color: accent, letterSpacing: "0.2em", marginTop: 2, fontFamily: "'Noto Sans SC', sans-serif" }}>{subtitle}</div>
      </div>
      <div style={{ fontSize: 13, color: "rgba(100,60,150,0.65)", lineHeight: 1.6, fontFamily: "'Noto Sans SC', sans-serif" }}>{desc}</div>
      <div style={{
        marginTop: 4,
        padding: "8px 24px",
        borderRadius: 20,
        background: `linear-gradient(135deg, ${accent}, ${accent}cc)`,
        color: "#fff",
        fontSize: 13,
        fontFamily: "'Noto Serif SC', serif",
        letterSpacing: "0.15em",
        boxShadow: `0 4px 16px ${accent}44`,
      }}>
        进入
      </div>
    </button>
  );
}
