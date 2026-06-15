import { Module } from "@nestjs/common";
import { ScreenGatewayModule } from "../screen-gateway/screen-gateway.module";
import { ParticipantsController } from "./participants.controller";
import { ParticipantsService } from "./participants.service";

@Module({
  imports: [ScreenGatewayModule],
  controllers: [ParticipantsController],
  providers: [ParticipantsService],
  exports: [ParticipantsService],
})
export class ParticipantsModule {}
