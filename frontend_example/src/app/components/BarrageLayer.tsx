import { useEffect, useRef, useState, useCallback } from "react";

export interface BarrageMsg {
  id: string;
  name: string;
  text: string;
  color: string;
  avatarLetter: string;
}

interface LiveItem extends BarrageMsg {
  row: number;
  speed: number; // px/s
  startTime: number;
  x: number; // current right offset px
}

const NUM_ROWS = 8;
const ROW_HEIGHT = 52; // px
const FONT_SIZE = 18;

const DEMO_MSGS: BarrageMsg[] = [
  { id: "d1",  name: "陈思远", text: "青春不散场 🌸",         color: "#9b59b6", avatarLetter: "陈" },
  { id: "d2",  name: "李梦琪", text: "毕业快乐！永远年轻 ✨",  color: "#7c3aed", avatarLetter: "李" },
  { id: "d3",  name: "王浩然", text: "软工2026 扬帆起航！",   color: "#a855f7", avatarLetter: "王" },
  { id: "d4",  name: "张雨欣", text: "感谢有你，江湖再见 🌙",  color: "#6d28d9", avatarLetter: "张" },
  { id: "d5",  name: "刘子豪", text: "一起走过的日子最珍贵",  color: "#8b5cf6", avatarLetter: "刘" },
  { id: "d6",  name: "赵雅婷", text: "今晚一定要中奖！🙏",    color: "#c084fc", avatarLetter: "赵" },
  { id: "d7",  name: "孙明轩", text: "见夏如晡，难忘四年",    color: "#7e22ce", avatarLetter: "孙" },
  { id: "d8",  name: "周晓彤", text: "哈哈哈好期待晚会！",    color: "#a21caf", avatarLetter: "周" },
  { id: "d9",  name: "吴嘉诚", text: "统计也是家人！❤️",      color: "#9333ea", avatarLetter: "吴" },
  { id: "d10", name: "郑  悦", text: "散是满天星，聚是一团火",color: "#7c3aed", avatarLetter: "郑" },
  { id: "d11", name: "钱紫涵", text: "期待下次相遇 🌿",       color: "#6d28d9", avatarLetter: "钱" },
  { id: "d12", name: "冯宇航", text: "别哭！一定要幸福 💜",   color: "#a855f7", avatarLetter: "冯" },
  { id: "d13", name: "沈静怡", text: "感恩遇见 最好的我们",   color: "#8b5cf6", avatarLetter: "沈" },
  { id: "d14", name: "韩博文", text: "我要中奖！快来抽我！",  color: "#c084fc", avatarLetter: "韩" },
  { id: "d15", name: "杨诗雨", text: "Happy Graduation 🎓",  color: "#9b59b6", avatarLetter: "杨" },
];

let uid = 100;

export function BarrageLayer({
  incoming,
  containerRef,
}: {
  incoming: BarrageMsg[];
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const [items, setItems] = useState<LiveItem[]>([]);
  const incomingRef = useRef<BarrageMsg[]>([]);
  const demoIdx = useRef(0);
  const rowSlots = useRef<Record<number, number>>({}); // row → timestamp last occupied

  const getWidth = () => containerRef.current?.offsetWidth ?? window.innerWidth;

  const pickRow = useCallback((): number => {
    const now = Date.now();
    // find row free for longest
    let bestRow = 0;
    let bestTime = Infinity;
    for (let r = 0; r < NUM_ROWS; r++) {
      const t = rowSlots.current[r] ?? 0;
      if (t < bestTime) { bestTime = t; bestRow = r; }
    }
    rowSlots.current[bestRow] = now;
    return bestRow;
  }, []);

  const spawnItem = useCallback((msg: BarrageMsg) => {
    const w = getWidth();
    const item: LiveItem = {
      ...msg,
      id: msg.id + "-" + (uid++),
      row: pickRow(),
      speed: 90 + Math.random() * 70,
      startTime: Date.now(),
      x: -w - 600,
    };
    setItems((prev) => [...prev.slice(-60), item]);
    // auto-remove after travel time
    const duration = ((w + 700) / item.speed) * 1000 + 500;
    setTimeout(() => {
      setItems((prev) => prev.filter((i) => i.id !== item.id));
    }, duration);
  }, [pickRow]);

  // Push incoming messages
  useEffect(() => {
    if (incoming.length > incomingRef.current.length) {
      const newOnes = incoming.slice(incomingRef.current.length);
      incomingRef.current = incoming;
      newOnes.forEach(spawnItem);
    }
  }, [incoming, spawnItem]);

  // Demo barrage loop
  useEffect(() => {
    const tick = () => {
      spawnItem(DEMO_MSGS[demoIdx.current % DEMO_MSGS.length]);
      demoIdx.current++;
    };
    tick();
    const interval = setInterval(tick, 1800);
    return () => clearInterval(interval);
  }, [spawnItem]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 5 }}>
      {items.map((item) => (
        <BarrageItem key={item.id} item={item} containerWidth={getWidth()} />
      ))}
    </div>
  );
}

function BarrageItem({ item, containerWidth }: { item: LiveItem; containerWidth: number }) {
  const [pos, setPos] = useState(containerWidth + 200);
  const rafRef = useRef<number>(0);
  const startRef = useRef(Date.now());
  const totalDist = containerWidth + 700;

  useEffect(() => {
    startRef.current = Date.now();
    const animate = () => {
      const elapsed = (Date.now() - startRef.current) / 1000;
      const traveled = elapsed * item.speed;
      setPos(containerWidth + 200 - traveled);
      if (traveled < totalDist + 100) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const top = 70 + item.row * ROW_HEIGHT;

  return (
    <div
      className="absolute flex items-center gap-2 whitespace-nowrap select-none"
      style={{
        top,
        left: pos,
        fontSize: FONT_SIZE,
        fontFamily: "'Noto Sans SC', sans-serif",
        fontWeight: 500,
      }}
    >
      {/* Avatar bubble */}
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          background: item.color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 12,
          color: "#fff",
          fontWeight: 700,
          flexShrink: 0,
          boxShadow: `0 0 8px ${item.color}88`,
        }}
      >
        {item.avatarLetter}
      </div>
      {/* Message pill */}
      <div
        style={{
          padding: "5px 16px",
          borderRadius: 24,
          background: "rgba(255,255,255,0.28)",
          backdropFilter: "blur(6px)",
          border: `1px solid ${item.color}44`,
          color: item.color,
          textShadow: "0 1px 4px rgba(255,255,255,0.6)",
          boxShadow: `0 2px 12px rgba(0,0,0,0.06), 0 0 0 1px ${item.color}22`,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <span style={{ fontSize: 13, opacity: 0.75 }}>{item.name}：</span>
        <span>{item.text}</span>
      </div>
    </div>
  );
}
