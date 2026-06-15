import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { maskPhone } from "../../common/utils/mask-phone";
import { ScreenGateway } from "../screen-gateway/screen.gateway";
import { CreateParticipantDto } from "./dto/create-participant.dto";

@Injectable()
export class ParticipantsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: ScreenGateway,
  ) {}

  async upsert(activityId: string, dto: CreateParticipantDto) {
    const phone = dto.phone.replace(/\D/g, "");
    const participant = await this.prisma.participant.upsert({
      where: { activityId_uniqueKey: { activityId, uniqueKey: phone } },
      create: {
        activityId,
        nickname: dto.nickname.trim(),
        phone,
        uniqueKey: phone,
      },
      update: {
        nickname: dto.nickname.trim(),
        phone,
      },
    });

    const count = await this.prisma.participant.count({ where: { activityId } });
    this.gateway.emitToActivity(activityId, "participant:count", { count });

    return { ...participant, maskedPhone: maskPhone(participant.phone) };
  }

  async winnerStatus(activityId: string, participantId: string) {
    const winner = await this.prisma.winner.findFirst({
      where: { activityId, participantId, recordStatus: "valid" },
      include: { prize: true },
    });
    return { hasWon: Boolean(winner), winner };
  }
}
