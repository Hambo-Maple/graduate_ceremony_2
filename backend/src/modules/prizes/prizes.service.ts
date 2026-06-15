import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { CreatePrizeDto } from "./dto/create-prize.dto";

@Injectable()
export class PrizesService {
  constructor(private readonly prisma: PrismaService) {}

  create(activityId: string, dto: CreatePrizeDto) {
    return this.prisma.prize.create({
      data: {
        activityId,
        name: dto.name.trim(),
        winnerCount: dto.winnerCount,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
  }

  list(activityId: string) {
    return this.prisma.prize.findMany({ where: { activityId }, orderBy: { sortOrder: "asc" } });
  }
}
