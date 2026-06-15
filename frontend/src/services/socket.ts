import { io } from "socket.io-client";

export function createActivitySocket(_activityId: string) {
  return io("/", { transports: ["websocket"] });
}
