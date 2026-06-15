import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { maskPhone } from "../../common/utils/mask-phone";
import { secureShuffle } from "../../common/utils/random";
import { PrismaService } from "../../prisma/prisma.service";
import { RedisService } from "../../redis/redis.service";
import { ScreenGateway } from "../screen-gateway/screen.gateway";
import { DrawLotteryDto } from "./dto/draw-lottery.dto";

@Injectable()
export class LotteryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly gateway: ScreenGateway,
  ) {}

  async draw(activityId: string, dto: DrawLotteryDto) {
    if (!dto.prizeId) return this.drawOne(activityId);
    const prizeId = dto.prizeId;
    const lockKey = `lottery:lock:${activityId}:${prizeId}`;
    const token = await this.redis.acquireLock(lockKey, 10000);
    if (!token) throw new ConflictException("当前奖项正在抽奖，请稍后");

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const prize = await tx.prize.findFirst({
          where: { id: dto.prizeId, activityId, status: "active" },
        });
        if (!prize) throw new NotFoundException("奖品不存在");

        const remaining = prize.winnerCount - prize.drawnCount;
        if (remaining <= 0) throw new BadRequestException("该奖项已抽完");

        const candidates = await tx.participant.findMany({
          where: {
            activityId,
            isBlocked: false,
            winners: {
              none: {
                activityId,
                recordStatus: "valid",
              },
            },
          },
        });
        if (candidates.length < remaining) {
          throw new BadRequestException(`可抽奖人数不足，当前仅 ${candidates.length} 人`);
        }

        const selected = secureShuffle(candidates).slice(0, remaining);
        const winners = [];

        for (const participant of selected) {
          try {
            const winner = await tx.winner.create({
              data: {
                activityId,
                prizeId: prize.id,
                participantId: participant.id,
                recordStatus: "valid",
                claimStatus: "unclaimed",
              },
              include: { participant: true, prize: true },
            });
            winners.push(winner);
          } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
              throw new ConflictException("抽奖冲突，请重试");
            }
            throw error;
          }
        }

        await tx.prize.update({
          where: { id: prize.id },
          data: { drawnCount: { increment: winners.length } },
        });
        await tx.operationLog.create({
          data: {
            type: "lottery.draw",
            activityId,
            payload: { prizeId: prize.id, winnerIds: winners.map((winner) => winner.id) },
          },
        });

        return { prize, winners };
      });

      const payload = {
        prize: result.prize,
        winners: result.winners.map((winner) => ({
            id: winner.id,
            participantId: winner.participantId,
            nickname: winner.participant.nickname,
            maskedPhone: maskPhone(winner.participant.phone),
            prizeName: winner.prize?.name || "中奖",
            drawTime: winner.drawTime,
          })),
      };
      this.gateway.emitToActivity(activityId, "lottery:result", payload);
      return payload;
    } finally {
      await this.redis.releaseLock(lockKey, token);
    }
  }

  async drawOne(activityId: string) {
    const lockKey = `lottery:lock:${activityId}:single`;
    const token = await this.redis.acquireLock(lockKey, 10000);
    if (!token) throw new ConflictException("当前活动正在抽奖，请稍后");

    try {
      const winner = await this.prisma.$transaction(async (tx) => {
        const activity = await tx.activity.findUnique({ where: { id: activityId } });
        if (!activity) throw new NotFoundException("活动不存在");

        const candidates = await tx.participant.findMany({
          where: {
            activityId,
            isBlocked: false,
            winners: {
              none: {
                activityId,
                recordStatus: "valid",
              },
            },
          },
        });

        if (candidates.length < 1) {
          throw new BadRequestException("当前没有可抽奖用户");
        }

        const participant = secureShuffle(candidates)[0];

        try {
          const record = await tx.winner.create({
            data: {
              activityId,
              participantId: participant.id,
              prizeId: null,
              recordStatus: "valid",
              claimStatus: "unclaimed",
            },
            include: { participant: true, prize: true },
          });

          await tx.operationLog.create({
            data: {
              type: "lottery.draw.single",
              activityId,
              payload: { winnerId: record.id, participantId: participant.id },
            },
          });

          return record;
        } catch (error) {
          if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            throw new ConflictException("抽奖冲突，请重试");
          }
          throw error;
        }
      });

      const payload = {
        prize: null,
        winners: [
          {
            id: winner.id,
            participantId: winner.participantId,
            nickname: winner.participant.nickname,
            maskedPhone: maskPhone(winner.participant.phone),
            prizeName: "中奖",
            drawTime: winner.drawTime,
            recordStatus: winner.recordStatus,
          },
        ],
      };

      this.gateway.emitToActivity(activityId, "lottery:result", payload);
      return payload;
    } finally {
      await this.redis.releaseLock(lockKey, token);
    }
  }
}
