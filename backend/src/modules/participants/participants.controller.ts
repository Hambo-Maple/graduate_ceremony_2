import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CreateParticipantDto } from "./dto/create-participant.dto";
import { ParticipantsService } from "./participants.service";

@Controller("activities/:activityId/participants")
export class ParticipantsController {
  constructor(private readonly participants: ParticipantsService) {}

  @Post()
  create(@Param("activityId") activityId: string, @Body() dto: CreateParticipantDto) {
    return this.participants.upsert(activityId, dto);
  }

  @Get(":participantId/winner-status")
  winnerStatus(@Param("activityId") activityId: string, @Param("participantId") participantId: string) {
    return this.participants.winnerStatus(activityId, participantId);
  }
}
