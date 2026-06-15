import { Module } from "@nestjs/common";
import { ScreenGatewayModule } from "../screen-gateway/screen-gateway.module";
import { BarragesController } from "./barrages.controller";
import { BarragesService } from "./barrages.service";

@Module({
  imports: [ScreenGatewayModule],
  controllers: [BarragesController],
  providers: [BarragesService],
})
export class BarragesModule {}
