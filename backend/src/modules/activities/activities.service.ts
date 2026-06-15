import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateActivityDto } from "./dto/create-activity.dto";
import { UpdateActivityDto, UpdateActivityStatusDto } from "./dto/update-activity.dto";

@Injectable()
export class ActivitiesService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateActivityDto) {
    return this.prisma.activity.create({
      data: {
        name: dto.name.trim(),
        themeConfig: dto.themeConfig as Prisma.InputJsonValue | undefined,
      },
    });
  }

  list() {
    return this.prisma.activity.findMany({ orderBy: { createdAt: "desc" } });
  }

  async get(activityId: string) {
    const activity = await this.prisma.activity.findUnique({ where: { id: activityId } });
    if (!activity) throw new NotFoundException("活动不存在");
    return activity;
  }

  async update(activityId: string, dto: UpdateActivityDto) {
    await this.get(activityId);
    return this.prisma.activity.update({
      where: { id: activityId },
      data: {
        ...(dto.name ? { name: dto.name.trim() } : {}),
        ...(dto.themeConfig ? { themeConfig: dto.themeConfig as Prisma.InputJsonValue } : {}),
      },
    });
  }

  async updateStatus(activityId: string, dto: UpdateActivityStatusDto) {
    await this.get(activityId);
    return this.prisma.activity.update({
      where: { id: activityId },
      data: { status: dto.status },
    });
  }

  async delete(activityId: string) {
    await this.get(activityId);
    await this.prisma.$transaction([
      this.prisma.operationLog.deleteMany({ where: { activityId } }),
      this.prisma.winner.deleteMany({ where: { activityId } }),
      this.prisma.barrage.deleteMany({ where: { activityId } }),
      this.prisma.prize.deleteMany({ where: { activityId } }),
      this.prisma.participant.deleteMany({ where: { activityId } }),
      this.prisma.activity.delete({ where: { id: activityId } }),
    ]);
    return { ok: true };
  }

  async clearRuntimeData(activityId: string) {
    await this.get(activityId);
    await this.prisma.$transaction([
      this.prisma.operationLog.deleteMany({ where: { activityId } }),
      this.prisma.winner.deleteMany({ where: { activityId } }),
      this.prisma.barrage.deleteMany({ where: { activityId } }),
      this.prisma.participant.deleteMany({ where: { activityId } }),
      this.prisma.prize.updateMany({ where: { activityId }, data: { drawnCount: 0 } }),
    ]);
    return { ok: true };
  }

  async screen(activityId: string) {
    const activity = await this.get(activityId);
    const [participantCount, barrageCount, prizes, winners, barrages] = await Promise.all([
      this.prisma.participant.count({ where: { activityId } }),
      this.prisma.barrage.count({ where: { activityId } }),
      this.prisma.prize.findMany({ where: { activityId }, orderBy: { sortOrder: "asc" } }),
      this.prisma.winner.findMany({
        where: { activityId, recordStatus: "valid" },
        include: { participant: true, prize: true },
        orderBy: { drawTime: "desc" },
      }),
      this.prisma.barrage.findMany({
        where: { activityId, status: "approved" },
        include: { participant: true },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
    ]);

    return {
      activity,
      participantCount,
      barrageCount,
      prizes,
      winners,
      barrages: barrages.reverse().map((barrage) => ({
        id: barrage.id,
        nickname: barrage.participant.nickname,
        content: barrage.content,
        createdAt: barrage.createdAt,
      })),
    };
  }
}
