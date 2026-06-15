import { message } from "antd";
import { QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { FloralBackground } from "../../components/FloralBackground";
import { BarrageMessage, drawOne, getScreen, Winner } from "../../services/api";
import { createActivitySocket } from "../../services/socket";

interface FlyingBarrage extends BarrageMessage {
  flyId: string;
  top: number;
  duration: number;
}

export function ScreenPage() {
  const { activityId = "" } = useParams();
  const [, setParticipantCount] = useState(0);
  const [, setBarrageCount] = useState(0);
  const [flyingBarrages, setFlyingBarrages] = useState<FlyingBarrage[]>([]);
  const [, setWinners] = useState<Winner[]>([]);
  const [, setSocketStatus] = useState("连接中");
  const [drawing, setDrawing] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [latestWinners, setLatestWinners] = useState<Winner[]>([]);
  const queueRef = useRef<BarrageMessage[]>([]);
  const cursorRef = useRef(0);
  const mobileUrl = useMemo(() => `${window.location.origin}/mobile/${activityId}`, [activityId]);

  async function loadScreen() {
    const data = await getScreen(activityId);
    setParticipantCount(data.participantCount);
    setBarrageCount(data.barrageCount);
    queueRef.current = data.barrages || [];
    cursorRef.current = 0;
    setWinners(
      data.winners.map((winner) => ({
        id: winner.id,
        prizeName: winner.prize?.name || "中奖",
        participantId: winner.participant.id,
        nickname: winner.participant.nickname,
        maskedPhone: winner.participant.maskedPhone || "",
        drawTime: winner.drawTime,
        recordStatus: "valid",
      })),
    );
  }

  async function handleLotteryRingClick() {
    if (!activityId) return;
    if (!drawing) {
      setLatestWinners([]);
      setDrawing(true);
      return;
    }

    if (resolving) return;
    try {
      setResolving(true);
      const result = await drawOne(activityId);
      setLatestWinners(result.winners);
      setWinners((items) => mergeWinners(result.winners, items));
      message.success(`抽中：${result.winners.map((winner) => winner.nickname).join("、")}`);
    } catch (error) {
      message.error(error instanceof Error ? error.message : "抽奖失败");
    } finally {
      setResolving(false);
      setDrawing(false);
    }
  }

  useEffect(() => {
    loadScreen().catch((error) => message.error(error.message));

    const socket = createActivitySocket(activityId);

    socket.on("connect", () => {
      setSocketStatus("已连接");
      socket.emit("screen:join", { activityId });
    });
    socket.on("disconnect", () => setSocketStatus("已断开"));
    socket.on("connect_error", () => setSocketStatus("连接失败"));

    socket.on("participant:count", (payload: { count: number }) => {
      setParticipantCount(payload.count);
    });

    socket.on("barrage:new", (payload: BarrageMessage) => {
      queueRef.current = [...queueRef.current, payload].slice(-200);
      setBarrageCount((count) => count + 1);
      spawnBarrage(payload);
    });

    socket.on("lottery:result", (payload: { winners: Winner[] }) => {
      setLatestWinners(payload.winners);
      setWinners((items) => mergeWinners(payload.winners, items));
      setDrawing(false);
      setResolving(false);
    });

    const timer = window.setInterval(() => {
      const queue = queueRef.current;
      if (!queue.length) return;
      const next = queue[cursorRef.current % queue.length];
      cursorRef.current += 1;
      spawnBarrage(next);
    }, 1300);

    return () => {
      window.clearInterval(timer);
      socket.disconnect();
    };
  }, [activityId]);

  function spawnBarrage(payload: BarrageMessage) {
    const barrage = createFlyingBarrage(payload);
    setFlyingBarrages((items) => [...items.slice(-80), barrage]);

    window.setTimeout(() => {
      setFlyingBarrages((items) => items.filter((item) => item.flyId !== barrage.flyId));
    }, barrage.duration + 500);
  }

  return (
    <main className="screen-page">
      <FloralBackground dim />
      <header className="screen-header">
        <div>
          <p className="screen-event-meta">2026 · 华东师范大学 · 软工&统计</p>
          <h1 className="screen-event-title">见夏如晤 · 毕业晚会</h1>
          <div className="screen-title-divider" />
        </div>
        <div className="screen-actions">
          <div className="qr-box">
            <QRCodeSVG value={mobileUrl} size={128} />
            <span><QrCode size={14} /> 扫码参与</span>
          </div>
        </div>
      </header>

      <section className="barrage-layer" aria-label="弹幕滚动区域">
        {flyingBarrages.map((barrage) => (
          <div
            className="barrage-item"
            key={barrage.flyId}
            style={{
              top: barrage.top,
              animationDuration: `${barrage.duration}ms`,
            }}
          >
            <span className="barrage-name">{barrage.nickname}</span>
            <span className="barrage-separator">：</span>
            <span>{barrage.content}</span>
          </div>
        ))}
      </section>

      <section className={`lottery-stage ${drawing ? "is-drawing" : ""} ${latestWinners.length ? "has-winner" : ""}`}>
        <button className="lottery-ring" type="button" onClick={handleLotteryRingClick} disabled={resolving}>
          <span className="lottery-label">
            {resolving ? "开奖中" : drawing ? "再点开奖" : latestWinners.length ? "恭喜中奖" : "点击抽奖"}
          </span>
          <strong>{drawing || resolving ? "抽取中" : latestWinners[0]?.nickname || "幸运待启"}</strong>
          {latestWinners.length > 1 ? <small>{latestWinners.slice(1).map((winner) => winner.nickname).join("、")}</small> : null}
        </button>
        {latestWinners.length ? (
          <div className="winner-banner">本轮中奖：{latestWinners.map((winner) => winner.nickname).join("、")}</div>
        ) : null}
      </section>
    </main>
  );
}

function mergeWinners(incoming: Winner[], current: Winner[]) {
  const seen = new Set<string>();
  return [...incoming, ...current].filter((winner) => {
    if (seen.has(winner.id)) return false;
    seen.add(winner.id);
    return true;
  });
}

function createFlyingBarrage(payload: BarrageMessage): FlyingBarrage {
  const trackCount = 8;
  const trackHeight = 52;

  return {
    ...payload,
    flyId: `${payload.id}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    top: Math.floor(Math.random() * trackCount) * trackHeight,
    duration: 9000 + Math.floor(Math.random() * 5000),
  };
}
