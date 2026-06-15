import { Module } from "@nestjs/common";
import { LotteryModule } from "../lottery/lottery.module";
import { WinnersController } from "./winners.controller";
import { WinnersService } from "./winners.service";

@Module({
  imports: [LotteryModule],
  controllers: [WinnersController],
  providers: [WinnersService],
})
export class WinnersModule {}
