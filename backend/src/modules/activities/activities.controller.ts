import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from "@nestjs/common";
import { CreateActivityDto } from "./dto/create-activity.dto";
import { ActivitiesService } from "./activities.service";
import { UpdateActivityDto, UpdateActivityStatusDto } from "./dto/update-activity.dto";

@Controller()
export class ActivitiesController {
  constructor(private readonly activities: ActivitiesService) {}

  @Post("admin/activities")
  create(@Body() dto: CreateActivityDto) {
    return this.activities.create(dto);
  }

  @Get("admin/activities")
  list() {
    return this.activities.list();
  }

  @Put("admin/activities/:activityId")
  update(@Param("activityId") activityId: string, @Body() dto: UpdateActivityDto) {
    return this.activities.update(activityId, dto);
  }

  @Patch("admin/activities/:activityId/status")
  updateStatus(@Param("activityId") activityId: string, @Body() dto: UpdateActivityStatusDto) {
    return this.activities.updateStatus(activityId, dto);
  }

  @Delete("admin/activities/:activityId")
  delete(@Param("activityId") activityId: string) {
    return this.activities.delete(activityId);
  }

  @Delete("admin/activities/:activityId/runtime-data")
  clearRuntimeData(@Param("activityId") activityId: string) {
    return this.activities.clearRuntimeData(activityId);
  }

  @Get("activities/:activityId")
  get(@Param("activityId") activityId: string) {
    return this.activities.get(activityId);
  }

  @Get("activities/:activityId/screen")
  screen(@Param("activityId") activityId: string) {
    return this.activities.screen(activityId);
  }
}
