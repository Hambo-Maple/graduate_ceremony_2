export function FloralBackground({ dim = false }: { dim?: boolean }) {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      {/* Gradient base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, #ede4f8 0%, #ddd0f4 18%, #cebcec 35%, #d9c8f2 52%, #e8d8f8 70%, #f5eeff 100%)",
        }}
      />
      {/* Soft radial glows */}
      <div className="absolute" style={{ width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(circle, rgba(192,140,240,0.32) 0%, transparent 70%)", top: -180, left: -180 }} />
      <div className="absolute" style={{ width: 800, height: 800, borderRadius: "50%", background: "radial-gradient(circle, rgba(220,190,255,0.28) 0%, transparent 70%)", bottom: -220, right: -160 }} />
      <div className="absolute" style={{ width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(168,120,230,0.2) 0%, transparent 70%)", top: "38%", right: "18%" }} />

      {/* Hydrangea clusters */}
      <HydrangeaCluster x={-40} y={-30} scale={1.5} opacity={0.52} rotation={12} />
      <HydrangeaCluster x="calc(100% - 220px)" y="calc(100% - 240px)" scale={1.7} opacity={0.48} rotation={-18} />
      <HydrangeaCluster x="calc(100% - 130px)" y={40} scale={0.85} opacity={0.36} rotation={28} />
      <HydrangeaCluster x={60} y="calc(100% - 170px)" scale={1.0} opacity={0.38} rotation={-8} />
      <HydrangeaCluster x="40%" y="-60px" scale={0.65} opacity={0.3} rotation={5} />

      {/* Scattered petals */}
      {PETALS.map((p, i) => <FloatingPetal key={i} {...p} />)}

      {/* Dot texture */}
      <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle, rgba(150,90,210,0.045) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />

      {/* Dim overlay for big screen legibility */}
      {dim && <div className="absolute inset-0" style={{ background: "rgba(60,20,100,0.08)" }} />}
    </div>
  );
}

const PETALS = [
  { x: "10%", y: "16%", size: 20, color: "#c4a0e4", rot: 42 },
  { x: "86%", y: "22%", size: 15, color: "#b08cd0", rot: -28 },
  { x: "54%", y: "6%",  size: 13, color: "#d0b4ec", rot: 65 },
  { x: "74%", y: "68%", size: 18, color: "#bc9cd8", rot: 18 },
  { x: "22%", y: "76%", size: 22, color: "#c898e6", rot: -48 },
  { x: "44%", y: "90%", size: 12, color: "#b48ccc", rot: 82 },
  { x: "66%", y: "40%", size: 14, color: "#d8b8f2", rot: -12 },
  { x: "32%", y: "52%", size: 11, color: "#c0a0dc", rot: 108 },
  { x: "5%",  y: "50%", size: 16, color: "#bb95d5", rot: -66 },
  { x: "93%", y: "55%", size: 13, color: "#caa8e0", rot: 35 },
];

function FloatingPetal({ x, y, size, color, rot }: { x: any; y: any; size: number; color: string; rot: number }) {
  return (
    <div className="absolute" style={{ left: x, top: y, opacity: 0.55 }}>
      <svg width={size * 2} height={size * 2} viewBox="0 0 40 40">
        <ellipse cx="20" cy="20" rx="8" ry="16" fill={color} transform={`rotate(${rot} 20 20)`} opacity="0.72" />
        <ellipse cx="20" cy="20" rx="6" ry="13" fill={color} transform={`rotate(${rot + 50} 20 20)`} opacity="0.45" />
      </svg>
    </div>
  );
}

function HydrangeaCluster({ x, y, scale, opacity, rotation }: { x: any; y: any; scale: number; opacity: number; rotation: number }) {
  const flowers = [
    { cx: 65, cy: 68 }, { cx: 105, cy: 52 }, { cx: 132, cy: 82 },
    { cx: 52, cy: 98 }, { cx: 88, cy: 108 }, { cx: 122, cy: 112 },
    { cx: 62, cy: 56 }, { cx: 102, cy: 88 }, { cx: 78, cy: 128 },
    { cx: 142, cy: 62 }, { cx: 48, cy: 128 }, { cx: 138, cy: 108 },
    { cx: 115, cy: 140 }, { cx: 72, cy: 145 },
  ];
  return (
    <div className="absolute" style={{ left: x, top: y, opacity, transform: `scale(${scale}) rotate(${rotation}deg)`, transformOrigin: "center" }}>
      <svg width="210" height="190" viewBox="0 0 210 190">
        <ellipse cx="78" cy="162" rx="32" ry="13" fill="#a0c070" opacity="0.55" transform="rotate(-18 78 162)" />
        <ellipse cx="122" cy="168" rx="28" ry="11" fill="#8ab058" opacity="0.48" transform="rotate(14 122 168)" />
        <ellipse cx="96" cy="165" rx="20" ry="9" fill="#94b864" opacity="0.4" transform="rotate(-5 96 165)" />
        <path d="M100 175 Q96 148 93 95" stroke="#8ab058" strokeWidth="3" fill="none" opacity="0.45" />
        {flowers.map((f, i) => (
          <HydrangeaFlower key={i} cx={f.cx} cy={f.cy}
            color={i % 4 === 0 ? "#b484d4" : i % 4 === 1 ? "#9868bc" : i % 4 === 2 ? "#c8a0e4" : "#a07cc8"} />
        ))}
      </svg>
    </div>
  );
}

function HydrangeaFlower({ cx, cy, color }: { cx: number; cy: number; color: string }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((angle, i) => (
        <ellipse key={i}
          cx={cx + Math.cos((angle * Math.PI) / 180) * 9}
          cy={cy + Math.sin((angle * Math.PI) / 180) * 9}
          rx="7" ry="5" fill={color}
          transform={`rotate(${angle} ${cx + Math.cos((angle * Math.PI) / 180) * 9} ${cy + Math.sin((angle * Math.PI) / 180) * 9})`}
          opacity="0.82" />
      ))}
      <circle cx={cx} cy={cy} r="4.5" fill="rgba(255,255,255,0.7)" />
      <circle cx={cx} cy={cy} r="2.2" fill={color} />
    </g>
  );
}
