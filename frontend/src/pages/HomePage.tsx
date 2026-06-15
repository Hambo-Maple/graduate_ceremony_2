import { Button } from "antd";
import { Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { FloralBackground } from "../components/FloralBackground";
import { Activity, getActivities } from "../services/api";

export function HomePage() {
  const [targetActivity, setTargetActivity] = useState<Activity | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getActivities()
      .then((activities) => {
        const active = activities.find((activity) => activity.status === "active") || activities[0] || null;
        setTargetActivity(active);
      })
      .finally(() => setLoaded(true));
  }, []);

  if (targetActivity) {
    return <Navigate to={`/screen/${targetActivity.id}`} replace />;
  }

  return (
    <main className="app-shell landing-shell">
      <FloralBackground />
      <header className="landing-hero">
        <div>
          <p className="eyebrow">LIVE EVENT TOOL</p>
          <h1>{loaded ? "弹幕抽奖系统" : "正在进入大屏"}</h1>
          <p>{loaded ? "还没有可进入的大屏活动，请先到后台创建活动。" : "正在查找可用活动..."}</p>
        </div>
        <div className="actions">
          <Link to="/admin">
            <Button type="primary" size="large" icon={<Settings size={18} />}>管理后台</Button>
          </Link>
        </div>
      </header>
    </main>
  );
}
