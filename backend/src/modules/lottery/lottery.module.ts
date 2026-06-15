import { Module } from "@nestjs/common";
import { ScreenGatewayModule } from "../screen-gateway/screen-gateway.module";
import { LotteryController } from "./lottery.controller";
import { LotteryService } from "./lottery.service";

@Module({
  imports: [ScreenGatewayModule],
  controllers: [LotteryController],
  providers: [LotteryService],
  exports: [LotteryService],
})
export class LotteryModule {}
