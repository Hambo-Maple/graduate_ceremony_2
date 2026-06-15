import { Button } from "antd";
import { Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { FloralBackground } from "../components/FloralBackground";

export function HomePage() {
  return (
    <main className="app-shell landing-shell">
      <FloralBackground />
      <header className="landing-hero">
        <div>
          <p className="eyebrow">LIVE EVENT TOOL</p>
          <h1>弹幕抽奖系统</h1>
          <p>扫码参与、实时弹幕、现场大屏抽奖、每人仅中奖一次。</p>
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
