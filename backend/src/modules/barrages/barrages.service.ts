import { BadRequestException, HttpException, HttpStatus, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { RedisService } from "../../redis/redis.service";
import { ScreenGateway } from "../screen-gateway/screen.gateway";
import { CreateBarrageDto } from "./dto/create-barrage.dto";

const FORBIDDEN_PATTERNS = [/赌博/i, /诈骗/i, /<script/i];

@Injectable()
export class BarragesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly gateway: ScreenGateway,
  ) {}

  async create(activityId: string, dto: CreateBarrageDto) {
    const content = dto.content.trim();
    if (FORBIDDEN_PATTERNS.some((pattern) => pattern.test(content))) {
      throw new BadRequestException("内容不符合规范");
    }

    const participant = await this.prisma.participant.findFirst({
      where: { id: dto.participantId, activityId, isBlocked: false },
    });
    if (!participant) throw new NotFoundException("请先报名参与活动");

    const limitKey = `barrage:rate:${activityId}:${participant.id}`;
    const allowed = await this.redis.client.set(limitKey, "1", "EX", 3, "NX");
    if (allowed !== "OK") throw new HttpException("发送太快了，请稍后再试", HttpStatus.TOO_MANY_REQUESTS);

    const barrage = await this.prisma.barrage.create({
      data: {
        activityId,
        participantId: participant.id,
        content,
        status: "approved",
      },
      include: { participant: true },
    });

    this.gateway.emitToActivity(activityId, "barrage:new", {
      id: barrage.id,
      nickname: participant.nickname,
      content: barrage.content,
      createdAt: barrage.createdAt,
    });

    return barrage;
  }

  list(activityId: string) {
    return this.prisma.barrage.findMany({
      where: { activityId },
      include: { participant: true },
      orderBy: { createdAt: "desc" },
    });
  }
}
