import { useEffect, useRef, useState, useCallback } from "react";

interface BarrageItem {
  id: number;
  text: string;
  row: number;
  speed: number;
  color: string;
  size: "sm" | "md" | "lg";
  avatar?: string;
}

const DEFAULT_MESSAGES = [
  "青春不散场 🌸", "恭喜中奖！🎉", "毕业快乐！", "感谢有你 💜",
  "见夏如晡 🌿", "四年的时光真的很难忘", "软工2026，扬帆起航！",
  "祝大家前程似锦 ✨", "永远年轻，永远热泪盈眶", "最好的我们",
  "别哭！一定要幸福", "江湖再见 🌙", "期待下次相遇",
  "你们都是最棒的！", "感谢每一段相遇 💐", "未来可期",
  "青春正好，不留遗憾", "一起走过的日子最珍贵", "统计也是家人！",
  "晚会好好看！", "我要中奖！🙏", "加油！加油！",
  "这个夏天，很美 🌸", "感恩相遇，感谢有你", "散是满天星",
  "哈哈哈好期待", "一起嗨！🎊", "毕业不散伙",
  "我好激动啊！！！", "今晚一定要中奖", "都来参与抽奖！",
  "祝大家都能中奖 🎁", "好开心好开心", "难忘的四年",
];

const COLORS = [
  "#9b59b6", "#7c3aed", "#a855f7", "#c084fc",
  "#8b5cf6", "#6d28d9", "#b45309", "#059669",
  "#dc2626", "#2563eb", "#d97706",
];

let idCounter = 0;

function createItem(messages: string[], existingRows: Set<number>, numRows: number): BarrageItem {
  const availableRows = Array.from({ length: numRows }, (_, i) => i).filter((r) => !existingRows.has(r));
  const row = availableRows.length > 0 ? availableRows[Math.floor(Math.random() * availableRows.length)] : Math.floor(Math.random() * numRows);
  const sizes: Array<"sm" | "md" | "lg"> = ["sm", "sm", "md", "md", "md", "lg"];
  return {
    id: ++idCounter,
    text: messages[Math.floor(Math.random() * messages.length)],
    row,
    speed: 60 + Math.random() * 60,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: sizes[Math.floor(Math.random() * sizes.length)],
  };
}

export function Barrage({ extraMessages = [] }: { extraMessages?: string[] }) {
  const allMessages = [...DEFAULT_MESSAGES, ...extraMessages];
  const [items, setItems] = useState<BarrageItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1200);
  const numRows = 7;

  useEffect(() => {
    if (containerRef.current) {
      setContainerWidth(containerRef.current.offsetWidth);
    }
  }, []);

  const addItem = useCallback(() => {
    setItems((prev) => {
      const existingRows = new Set(prev.map((i) => i.row));
      const item = createItem(allMessages, existingRows, numRows);
      return [...prev.slice(-40), item];
    });
  }, [allMessages]);

  useEffect(() => {
    const initialItems: BarrageItem[] = [];
    for (let i = 0; i < numRows; i++) {
      initialItems.push({
        id: ++idCounter,
        text: allMessages[Math.floor(Math.random() * allMessages.length)],
        row: i,
        speed: 60 + Math.random() * 50,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: ["sm", "md", "md", "lg"][Math.floor(Math.random() * 4)] as "sm" | "md" | "lg",
      });
    }
    setItems(initialItems);
  }, []);

  useEffect(() => {
    const interval = setInterval(addItem, 1400);
    return () => clearInterval(interval);
  }, [addItem]);

  const rowHeight = 100 / numRows;

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 5 }}>
      {items.map((item) => (
        <BarrageMessage key={item.id} item={item} containerWidth={containerWidth} rowHeight={rowHeight} />
      ))}
    </div>
  );
}

function BarrageMessage({
  item,
  containerWidth,
  rowHeight,
}: {
  item: BarrageItem;
  containerWidth: number;
  rowHeight: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [gone, setGone] = useState(false);
  const duration = (containerWidth + 400) / item.speed;
  const topPct = item.row * rowHeight + rowHeight * 0.15;

  useEffect(() => {
    const t1 = setTimeout(() => setStarted(true), 50);
    const t2 = setTimeout(() => setGone(true), duration * 1000 + 200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [duration]);

  if (gone) return null;

  const fontSize = item.size === "sm" ? "14px" : item.size === "lg" ? "20px" : "16px";

  return (
    <div
      ref={ref}
      className="absolute flex items-center gap-2 whitespace-nowrap select-none"
      style={{
        top: `${topPct}%`,
        right: started ? `${containerWidth + 10}px` : "-10px",
        transform: started ? `translateX(${containerWidth + 10}px)` : "translateX(-10px)",
        transition: started ? `transform ${duration}s linear` : "none",
        fontSize,
        color: item.color,
        fontFamily: "'Noto Sans SC', sans-serif",
        fontWeight: item.size === "lg" ? 700 : 400,
        textShadow: "0 0 12px rgba(255,255,255,0.8), 0 1px 3px rgba(0,0,0,0.15)",
        padding: "4px 12px",
        borderRadius: "20px",
        background: "rgba(255,255,255,0.22)",
        backdropFilter: "blur(4px)",
        border: `1px solid ${item.color}33`,
      }}
    >
      {item.text}
    </div>
  );
}
