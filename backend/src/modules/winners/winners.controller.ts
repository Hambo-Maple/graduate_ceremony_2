import { Body, Controller, Get, Param, Patch } from "@nestjs/common";
import { VoidWinnerDto } from "./dto/void-winner.dto";
import { WinnersService } from "./winners.service";

@Controller("admin/activities/:activityId/winners")
export class WinnersController {
  constructor(private readonly winners: WinnersService) {}

  @Get()
  list(@Param("activityId") activityId: string) {
    return this.winners.list(activityId);
  }

  @Patch(":winnerId/void")
  void(@Param("winnerId") winnerId: string, @Body() dto: VoidWinnerDto) {
    return this.winners.void(winnerId, dto);
  }
}
