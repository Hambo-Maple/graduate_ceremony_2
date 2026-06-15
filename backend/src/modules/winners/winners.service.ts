import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { maskPhone } from "../../common/utils/mask-phone";
import { PrismaService } from "../../prisma/prisma.service";
import { LotteryService } from "../lottery/lottery.service";
import { VoidWinnerDto } from "./dto/void-winner.dto";

@Injectable()
export class WinnersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly lottery: LotteryService,
  ) {}

  async list(activityId: string) {
    const winners = await this.prisma.winner.findMany({
      where: { activityId },
      include: { participant: true, prize: true },
      orderBy: { drawTime: "desc" },
    });

    return winners.map((winner) => ({
      id: winner.id,
      prizeId: winner.prizeId,
      prizeName: winner.prize?.name || "中奖",
      participantId: winner.participantId,
      nickname: winner.participant.nickname,
      maskedPhone: maskPhone(winner.participant.phone),
      drawTime: winner.drawTime,
      claimStatus: winner.claimStatus,
      recordStatus: winner.recordStatus,
    }));
  }

  async void(winnerId: string, dto: VoidWinnerDto) {
    const winner = await this.prisma.winner.findUnique({
      where: { id: winnerId },
      include: { prize: true },
    });
    if (!winner) throw new NotFoundException("中奖记录不存在");
    if (winner.recordStatus === "voided") throw new BadRequestException("中奖记录已作废");

    await this.prisma.$transaction([
      this.prisma.winner.update({
        where: { id: winnerId },
        data: { recordStatus: "voided" },
      }),
      ...(winner.prizeId
        ? [
            this.prisma.prize.update({
              where: { id: winner.prizeId },
              data: { drawnCount: { decrement: 1 } },
            }),
          ]
        : []),
      this.prisma.operationLog.create({
        data: {
          type: "winner.void",
          activityId: winner.activityId,
          payload: { winnerId, allowRedraw: dto.allowRedraw ?? true },
        },
      }),
    ]);

    if (dto.allowRedraw === false) {
      return { voided: true, redraw: null };
    }

    const redraw = winner.prizeId
      ? await this.lottery.draw(winner.activityId, { prizeId: winner.prizeId })
      : await this.lottery.drawOne(winner.activityId);
    return { voided: true, redraw };
  }
}
