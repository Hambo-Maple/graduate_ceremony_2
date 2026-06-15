import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ActivitiesModule } from "./modules/activities/activities.module";
import { BarragesModule } from "./modules/barrages/barrages.module";
import { LotteryModule } from "./modules/lottery/lottery.module";
import { ParticipantsModule } from "./modules/participants/participants.module";
import { PrizesModule } from "./modules/prizes/prizes.module";
import { ScreenGatewayModule } from "./modules/screen-gateway/screen-gateway.module";
import { WinnersModule } from "./modules/winners/winners.module";
import { PrismaModule } from "./prisma/prisma.module";
import { RedisModule } from "./redis/redis.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    RedisModule,
    ScreenGatewayModule,
    ActivitiesModule,
    ParticipantsModule,
    BarragesModule,
    PrizesModule,
    LotteryModule,
    WinnersModule,
  ],
})
export class AppModule {}
