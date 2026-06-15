import {
  Button,
  message,
  Modal,
  Popconfirm,
  Space,
  Table,
  Tag,
} from "antd";
import { MessageSquareText, Monitor, RefreshCcw, Smartphone, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { FloralBackground } from "../../components/FloralBackground";
import {
  Activity,
  AdminBarrageMessage,
  clearActivityRuntimeData,
  createActivity,
  drawOne,
  getActivities,
  getBarrages,
  getWinners,
  voidWinner,
  Winner,
} from "../../services/api";

const CEREMONY_NAME = "见夏如晤";

export function AdminPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activityId, setActivityId] = useState<string>();
  const [winners, setWinners] = useState<Winner[]>([]);
  const [barrages, setBarrages] = useState<AdminBarrageMessage[]>([]);
  const [barrageModalOpen, setBarrageModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const activeActivity = useMemo(
    () => activities.find((activity) => activity.id === activityId),
    [activities, activityId],
  );

  async function load(targetActivityId?: string | null) {
    setLoading(true);
    try {
      const list = await getActivities();
      setActivities(list);
      const requestedActivityId = targetActivityId === undefined ? activityId : targetActivityId;
      const nextActivityId =
        requestedActivityId && list.some((activity) => activity.id === requestedActivityId)
          ? requestedActivityId
          : list[0]?.id;
      setActivityId(nextActivityId);
      if (nextActivityId) {
        setWinners(await getWinners(nextActivityId));
      } else {
        setWinners([]);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch((error) => message.error(error.message));
  }, []);

  useEffect(() => {
    if (!activityId) return;
    getWinners(activityId).then(setWinners);
  }, [activityId]);

  async function handleEnsureActivity() {
    const activity = await createActivity(CEREMONY_NAME);
    message.success("见夏如晤活动已创建");
    await load(activity.id);
  }

  async function handleClearRuntimeData() {
    if (!activityId) return;
    await clearActivityRuntimeData(activityId);
    message.success("现场数据已清空");
    setBarrages([]);
    await load(activityId);
  }

  async function handleOpenBarrages() {
    if (!activityId) return;
    const items = await getBarrages(activityId);
    setBarrages(items);
    setBarrageModalOpen(true);
  }

  async function handleDrawOne() {
    if (!activityId) return;
    const result = await drawOne(activityId);
    message.success(`中奖：${result.winners.map((winner) => winner.nickname).join("、")}`);
    await load(activityId);
  }

  async function handleVoidWinner(winnerId: string, allowRedraw: boolean) {
    const result = await voidWinner(winnerId, allowRedraw);
    if (allowRedraw && result.redraw?.winners.length) {
      message.success(`已作废并重抽：${result.redraw.winners.map((winner) => winner.nickname).join("、")}`);
    } else {
      message.success("中奖记录已作废");
    }
    await load(activityId);
  }

  return (
    <main className="app-shell">
      <FloralBackground />
      <header className="topbar">
        <div>
          <p className="eyebrow">ADMIN CONSOLE</p>
          <h1>见夏如晤控制台</h1>
        </div>
        <div className="actions">
          {activityId && (
            <>
              <Button href={`/screen/${activityId}`} target="_blank" icon={<Monitor size={16} />}>
                打开大屏
              </Button>
              <Button href={`/mobile/${activityId}`} target="_blank" icon={<Smartphone size={16} />}>
                手机端
              </Button>
            </>
          )}
        </div>
      </header>

      <section className="admin-grid">
        <div className="panel">
          <h2>活动准备</h2>
          {activeActivity ? (
            <div className="activity-tools">
              <Space wrap>
                <Popconfirm
                  title="确认清空现场数据？"
                  description="会删除报名用户、弹幕、中奖记录和操作日志，让大屏回到干净状态。"
                  okText="清空"
                  cancelText="取消"
                  onConfirm={handleClearRuntimeData}
                >
                  <Button danger icon={<RefreshCcw size={16} />}>清空现场数据</Button>
                </Popconfirm>
                <Button icon={<MessageSquareText size={16} />} onClick={handleOpenBarrages}>
                  查看所有弹幕消息
                </Button>
              </Space>
            </div>
          ) : (
            <Button type="primary" loading={loading} onClick={handleEnsureActivity}>
              创建见夏如晤活动
            </Button>
          )}
        </div>

        <div className="panel">
          <h2>抽人</h2>
          <Button type="primary" size="large" disabled={!activityId} icon={<Sparkles size={18} />} onClick={handleDrawOne}>
            抽一个人
          </Button>
          <p>不设置奖品，系统会自动排除当前活动已经中过的人。</p>
        </div>
      </section>

      <section className="panel">
        <h2>中奖名单</h2>
        <Table
          rowKey="id"
          dataSource={winners}
          pagination={false}
          columns={[
            { title: "中奖者", dataIndex: "nickname" },
            { title: "手机号", dataIndex: "maskedPhone" },
            {
              title: "状态",
              dataIndex: "recordStatus",
              render: (status: string) => (
                <Tag color={status === "valid" ? "green" : "red"}>{status === "valid" ? "有效" : "已作废"}</Tag>
              ),
            },
            { title: "中奖时间", dataIndex: "drawTime" },
            {
              title: "操作",
              render: (_, record) =>
                record.recordStatus === "valid" ? (
                  <Space wrap>
                    <Popconfirm
                      title="作废并重新抽取？"
                      okText="确认"
                      cancelText="取消"
                      onConfirm={() => handleVoidWinner(record.id, true)}
                    >
                      <Button size="small" type="primary">
                        作废并重抽
                      </Button>
                    </Popconfirm>
                    <Popconfirm
                      title="仅作废该中奖记录？"
                      okText="确认"
                      cancelText="取消"
                      onConfirm={() => handleVoidWinner(record.id, false)}
                    >
                      <Button size="small" danger>
                        仅作废
                      </Button>
                    </Popconfirm>
                  </Space>
                ) : null,
            },
          ]}
        />
      </section>

      <Modal
        title="所有弹幕消息"
        open={barrageModalOpen}
        onCancel={() => setBarrageModalOpen(false)}
        footer={null}
        width={860}
      >
        <Table
          rowKey="id"
          dataSource={barrages}
          pagination={{ pageSize: 8 }}
          columns={[
            { title: "发送人", dataIndex: ["participant", "nickname"], width: 140 },
            { title: "内容", dataIndex: "content" },
            {
              title: "发送时间",
              dataIndex: "createdAt",
              width: 220,
              render: (value: string) => new Date(value).toLocaleString("zh-CN"),
            },
          ]}
        />
      </Modal>
    </main>
  );
}
