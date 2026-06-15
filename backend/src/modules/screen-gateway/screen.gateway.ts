import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";

@WebSocketGateway({
  cors: { origin: true, credentials: true },
})
export class ScreenGateway {
  @WebSocketServer()
  server!: Server;

  @SubscribeMessage("screen:join")
  joinActivity(@MessageBody() body: { activityId: string }, @ConnectedSocket() socket: Socket) {
    socket.join(this.room(body.activityId));
    return { ok: true };
  }

  emitToActivity(activityId: string, event: string, payload: unknown) {
    this.server.to(this.room(activityId)).emit(event, payload);
  }

  private room(activityId: string) {
    return `activity:${activityId}`;
  }
}
