import { Button, Form, Input, message } from "antd";
import { MessageCircle, Send, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FloralBackground } from "../../components/FloralBackground";
import { Activity, getActivity, joinActivity, Participant, sendBarrage } from "../../services/api";

export function MobilePage() {
  const { activityId = "" } = useParams();
  const [joinForm] = Form.useForm();
  const [barrageForm] = Form.useForm();
  const [activity, setActivity] = useState<Activity>();
  const [participant, setParticipant] = useState<Participant | null>(() => {
    const raw = localStorage.getItem(`participant:${activityId}`);
    return raw ? JSON.parse(raw) : null;
  });
  const [joining, setJoining] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    getActivity(activityId).then(setActivity).catch((error) => message.error(error.message));
  }, [activityId]);

  useEffect(() => {
    const raw = localStorage.getItem(`participant:${activityId}`);
    const saved = raw ? JSON.parse(raw) : null;
    setParticipant(saved);
    joinForm.setFieldsValue(saved || {});
  }, [activityId, joinForm]);

  async function handleJoin(values: { nickname: string; phone: string }) {
    try {
      setJoining(true);
      const joined = await joinActivity(activityId, values);
      setParticipant(joined);
      localStorage.setItem(`participant:${activityId}`, JSON.stringify(joined));
      message.success("参与信息已保存，可以发送弹幕了");
    } catch (error) {
      message.error(error instanceof Error ? error.message : "保存参与信息失败");
    } finally {
      setJoining(false);
    }
  }

  async function handleBarrage(values: { content: string }) {
    if (!participant) {
      message.warning("请先保存参与信息");
      return;
    }
    try {
      setSending(true);
      await sendBarrage(activityId, { participantId: participant.id, content: values.content });
      barrageForm.resetFields();
      message.success("弹幕已发送，等待上墙");
    } catch (error) {
      message.error(error instanceof Error ? error.message : "弹幕发送失败");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="mobile-page">
      <FloralBackground />
      <section className="mobile-hero">
        <p className="eyebrow">BARRAGE LOTTERY</p>
        <h1>{activity?.name || "活动加载中"}</h1>
        <p>填写身份后即可发送弹幕上墙，并参与现场抽奖。</p>
      </section>

      <section className="panel glass-panel">
        <h2><UserRound size={18} /> 我的信息</h2>
        <Form form={joinForm} layout="vertical" onFinish={handleJoin} initialValues={participant || undefined}>
          <Form.Item name="nickname" label="昵称" rules={[{ required: true }]}>
            <Input maxLength={30} placeholder="请输入昵称" />
          </Form.Item>
          <Form.Item name="phone" label="手机号" rules={[{ required: true }]}>
            <Input maxLength={20} placeholder="用于唯一身份识别" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={joining} icon={<UserRound size={16} />}>
            保存参与信息
          </Button>
        </Form>
        {participant ? <p className="status-text">当前身份：{participant.nickname}</p> : null}
      </section>

      <section className="panel glass-panel">
        <h2><MessageCircle size={18} /> 发送弹幕</h2>
        <Form form={barrageForm} layout="vertical" onFinish={handleBarrage}>
          <Form.Item name="content" rules={[{ required: true, max: 50 }]}>
            <Input.TextArea rows={4} maxLength={50} showCount placeholder="说点什么吧..." />
          </Form.Item>
          <Button type="primary" htmlType="submit" block disabled={!participant} loading={sending} icon={<Send size={16} />}>
            发送上墙
          </Button>
        </Form>
        {!participant ? <p className="status-text">保存参与信息后即可发送上墙。</p> : null}
      </section>
    </main>
  );
}
