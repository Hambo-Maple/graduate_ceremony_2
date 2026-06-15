import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { BarragesService } from "./barrages.service";
import { CreateBarrageDto } from "./dto/create-barrage.dto";

@Controller()
export class BarragesController {
  constructor(private readonly barrages: BarragesService) {}

  @Post("activities/:activityId/barrages")
  create(@Param("activityId") activityId: string, @Body() dto: CreateBarrageDto) {
    return this.barrages.create(activityId, dto);
  }

  @Get("admin/activities/:activityId/barrages")
  list(@Param("activityId") activityId: string) {
    return this.barrages.list(activityId);
  }
}
