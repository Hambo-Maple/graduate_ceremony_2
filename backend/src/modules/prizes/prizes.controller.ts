import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CreatePrizeDto } from "./dto/create-prize.dto";
import { PrizesService } from "./prizes.service";

@Controller("admin/activities/:activityId/prizes")
export class PrizesController {
  constructor(private readonly prizes: PrizesService) {}

  @Post()
  create(@Param("activityId") activityId: string, @Body() dto: CreatePrizeDto) {
    return this.prizes.create(activityId, dto);
  }

  @Get()
  list(@Param("activityId") activityId: string) {
    return this.prizes.list(activityId);
  }
}
