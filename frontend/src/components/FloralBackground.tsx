export function FloralBackground({ dim = false }: { dim?: boolean }) {
  return (
    <div className="floral-background" aria-hidden="true">
      <div className="floral-base" />
      <HydrangeaCluster className="cluster cluster-a" />
      <HydrangeaCluster className="cluster cluster-b" />
      <HydrangeaCluster className="cluster cluster-c" />
      <HydrangeaCluster className="cluster cluster-d" />
      <HydrangeaCluster className="cluster cluster-e" />
      <HydrangeaCluster className="cluster cluster-f" />
      <HydrangeaCluster className="cluster cluster-g" />
      <HydrangeaCluster className="cluster cluster-h" />
      <FloralSprig className="sprig sprig-a" />
      <FloralSprig className="sprig sprig-b" />
      <FloralSprig className="sprig sprig-c" />
      <FloralSprig className="sprig sprig-d" />
      <div className="flower-shadow flower-shadow-a" />
      <div className="flower-shadow flower-shadow-b" />
      <div className="flower-shadow flower-shadow-c" />
      <div className="flower-shadow flower-shadow-d" />
      <div className="petal petal-a" />
      <div className="petal petal-b" />
      <div className="petal petal-c" />
      <div className="petal petal-d" />
      <div className="petal petal-e" />
      <div className="petal petal-f" />
      <div className="petal petal-g" />
      <div className="petal petal-h" />
      <div className="petal petal-i" />
      <div className="petal petal-j" />
      <div className="petal petal-k" />
      <div className="petal petal-l" />
      <div className="floral-dots" />
      {dim ? <div className="floral-dim" /> : null}
    </div>
  );
}

function HydrangeaCluster({ className }: { className: string }) {
  const flowers = [
    [62, 68],
    [98, 52],
    [128, 78],
    [54, 100],
    [92, 108],
    [124, 116],
    [76, 132],
    [112, 142],
  ];

  return (
    <svg className={className} width="190" height="176" viewBox="0 0 190 176">
      <ellipse cx="80" cy="155" rx="30" ry="12" fill="#94b864" opacity="0.45" transform="rotate(-16 80 155)" />
      <ellipse cx="118" cy="158" rx="26" ry="10" fill="#7fa856" opacity="0.38" transform="rotate(14 118 158)" />
      <path d="M96 164 Q92 136 92 86" stroke="#82a95a" strokeWidth="3" fill="none" opacity="0.42" />
      {flowers.map(([cx, cy], index) => (
        <Flower
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          color={index % 3 === 0 ? "#b784d7" : index % 3 === 1 ? "#9868bc" : "#caa5e8"}
        />
      ))}
    </svg>
  );
}

function Flower({ cx, cy, color }: { cx: number; cy: number; color: string }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((angle) => {
        const x = cx + Math.cos((angle * Math.PI) / 180) * 8;
        const y = cy + Math.sin((angle * Math.PI) / 180) * 8;
        return (
          <ellipse
            key={angle}
            cx={x}
            cy={y}
            rx="7"
            ry="5"
            fill={color}
            opacity="0.8"
            transform={`rotate(${angle} ${x} ${y})`}
          />
        );
      })}
      <circle cx={cx} cy={cy} r="4" fill="rgba(255,255,255,0.72)" />
      <circle cx={cx} cy={cy} r="2" fill={color} />
    </g>
  );
}

function FloralSprig({ className }: { className: string }) {
  const blooms = [
    [22, 34, "#cba7ea"],
    [48, 22, "#a779cf"],
    [70, 48, "#b889dc"],
    [104, 32, "#d3b4ee"],
    [128, 62, "#9d70c4"],
  ] as const;

  return (
    <svg className={className} width="170" height="112" viewBox="0 0 170 112">
      <path d="M8 92 C38 58 76 74 104 42 C122 22 142 18 160 12" stroke="#82a95a" strokeWidth="3" fill="none" opacity="0.38" />
      <ellipse cx="54" cy="70" rx="18" ry="7" fill="#8fb363" opacity="0.34" transform="rotate(-24 54 70)" />
      <ellipse cx="108" cy="44" rx="17" ry="6" fill="#7fa856" opacity="0.3" transform="rotate(20 108 44)" />
      {blooms.map(([cx, cy, color]) => (
        <Flower key={`${cx}-${cy}`} cx={cx} cy={cy} color={color} />
      ))}
    </svg>
  );
}
