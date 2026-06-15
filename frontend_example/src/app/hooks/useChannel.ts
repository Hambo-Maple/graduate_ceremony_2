import { useEffect, useRef, useCallback } from "react";

export type ChannelMessage =
  | { type: "barrage"; id: string; name: string; text: string; color: string; avatarLetter: string }
  | { type: "join_lottery"; id: string; name: string }
  | { type: "lottery_start" }
  | { type: "lottery_winner"; winners: string[] }
  | { type: "lottery_reset" };

const CHANNEL_NAME = "graduation_lottery_2026";

export function useChannel(onMessage: (msg: ChannelMessage) => void) {
  const channelRef = useRef<BroadcastChannel | null>(null);
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  useEffect(() => {
    const ch = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current = ch;
    ch.onmessage = (e) => onMessageRef.current(e.data as ChannelMessage);
    return () => ch.close();
  }, []);

  const send = useCallback((msg: ChannelMessage) => {
    channelRef.current?.postMessage(msg);
  }, []);

  return { send };
}
