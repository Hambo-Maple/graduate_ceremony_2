import {
  Button,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
} from "antd";
import { ExternalLink, Monitor, Smartphone } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { FloralBackground } from "../../components/FloralBackground";
import {
  Activity,
  createActivity,
  createPrize,
  deleteActivity,
  drawLottery,
  getActivities,
  getScreen,
  getWinners,
  Prize,
  updateActivity,
  updateActivityStatus,
  voidWinner,
  Winner,
} from "../../services/api";

const statusOptions = [
  { label: "草稿", value: "draft" },
  { label: "进行中", value: "active" },
  { label: "已结束", value: "ended" },
  { label: "已停用", value: "disabled" },
];

const statusColor: Record<string, string> = {
  draft: "default",
  active: "green",
  ended: "blue",
  disabled: "red",
};

export function AdminPage() {
  const [activityForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activityId, setActivityId] = useState<string>();
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [winners, setWinners] = useState<Winner[]>([]);
  const [editing, setEditing] = useState(false);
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
        const screen = await getScreen(nextActivityId);
        setPrizes(screen.prizes);
        setWinners(await getWinners(nextActivityId));
      } else {
        setPrizes([]);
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
    getScreen(activityId).then((screen) => setPrizes(screen.prizes));
    getWinners(activityId).then(setWinners);
  }, [activityId]);

  function openEdit() {
    if (!activeActivity) return;
    editForm.setFieldsValue({ name: activeActivity.name });
    setEditing(true);
  }

  async function handleCreateActivity(values: { name: string }) {
    const activity = await createActivity(values.name);
    message.success("活动已创建");
    activityForm.resetFields();
    await load(activity.id);
  }

  async function handleUpdateActivity(values: { name: string }) {
    if (!activityId) return;
    await updateActivity(activityId, values);
    message.success("活动已更新");
    setEditing(false);
    await load(activityId);
  }

  async function handleStatusChange(status: string) {
    if (!activityId) return;
    await updateActivityStatus(activityId, status);
    message.success("活动状态已更新");
    await load(activityId);
  }

  async function handleDeleteActivity() {
    if (!activityId) return;
    await deleteActivity(activityId);
    message.success("活动已删除");
    await load(null);
  }

  async function handleCreatePrize(values: { name: string; winnerCount: number }) {
    if (!activityId) return;
    await createPrize(activityId, values);
    message.success("奖品已创建");
    await load(activityId);
  }

  async function handleDraw(values: { prizeId: string }) {
    if (!activityId) return;
    const result = await drawLottery(activityId, values.prizeId);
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
          <h1>管理后台</h1>
          <p>{activeActivity ? `当前活动：${activeActivity.name}` : "请先创建活动"}</p>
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
              <Button href={`/screen/${activityId}`} target="_blank" type="primary" icon={<ExternalLink size={16} />}>
                现场入口
              </Button>
            </>
          )}
        </div>
      </header>

      <section className="admin-grid">
        <div className="panel">
          <h2>活动</h2>
          <Form form={activityForm} layout="vertical" onFinish={handleCreateActivity}>
            <Form.Item name="name" label="活动名称" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Button type="primary" htmlType="submit">
              创建活动
            </Button>
          </Form>

          <Select
            className="full control-gap"
            value={activityId}
            onChange={setActivityId}
            loading={loading}
            options={activities.map((activity) => ({ label: activity.name, value: activity.id }))}
          />

          {activeActivity && (
            <div className="activity-tools">
              <Tag color={statusColor[activeActivity.status]}>{activeActivity.status}</Tag>
              <Select
                className="full"
                value={activeActivity.status}
                options={statusOptions}
                onChange={handleStatusChange}
              />
              <Space wrap>
                <Button onClick={openEdit}>编辑活动</Button>
                <Popconfirm
                  title="确认删除活动？"
                  description="删除后会同时删除该活动的用户、弹幕、奖品和中奖记录。"
                  okText="删除"
                  cancelText="取消"
                  onConfirm={handleDeleteActivity}
                >
                  <Button danger>删除活动</Button>
                </Popconfirm>
              </Space>
            </div>
          )}
        </div>

        <div className="panel">
          <h2>奖品</h2>
          <Form layout="vertical" onFinish={handleCreatePrize}>
            <Form.Item name="name" label="奖品名称" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="winnerCount" label="中奖人数" initialValue={1} rules={[{ required: true }]}>
              <InputNumber min={1} className="full" />
            </Form.Item>
            <Button type="primary" htmlType="submit" disabled={!activityId}>
              添加奖品
            </Button>
          </Form>
        </div>

        <div className="panel">
          <h2>抽奖</h2>
          <Form layout="vertical" onFinish={handleDraw}>
            <Form.Item name="prizeId" label="选择奖项" rules={[{ required: true }]}>
              <Select
                options={prizes.map((prize) => ({
                  label: `${prize.name}，剩余 ${prize.winnerCount - prize.drawnCount}`,
                  value: prize.id,
                  disabled: prize.winnerCount <= prize.drawnCount,
                }))}
              />
            </Form.Item>
            <Button type="primary" htmlType="submit" disabled={!activityId}>
              开始抽奖
            </Button>
          </Form>
          <p>系统会自动排除当前活动已中奖用户。</p>
        </div>
      </section>

      <section className="panel">
        <h2>中奖名单</h2>
        <Table
          rowKey="id"
          dataSource={winners}
          pagination={false}
          columns={[
            { title: "奖项", dataIndex: "prizeName" },
            { title: "昵称", dataIndex: "nickname" },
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
        title="编辑活动"
        open={editing}
        onCancel={() => setEditing(false)}
        onOk={() => editForm.submit()}
        okText="保存"
        cancelText="取消"
      >
        <Form form={editForm} layout="vertical" onFinish={handleUpdateActivity}>
          <Form.Item name="name" label="活动名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </main>
  );
}
