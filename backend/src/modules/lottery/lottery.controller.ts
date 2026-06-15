import { Body, Controller, Param, Post } from "@nestjs/common";
import { DrawLotteryDto } from "./dto/draw-lottery.dto";
import { LotteryService } from "./lottery.service";

@Controller("admin/activities/:activityId/lottery")
export class LotteryController {
  constructor(private readonly lottery: LotteryService) {}

  @Post("draw")
  draw(@Param("activityId") activityId: string, @Body() dto: DrawLotteryDto) {
    if (!dto.prizeId) return this.lottery.drawOne(activityId);
    return this.lottery.draw(activityId, dto);
  }

  @Post("draw-one")
  drawOne(@Param("activityId") activityId: string) {
    return this.lottery.drawOne(activityId);
  }
}
