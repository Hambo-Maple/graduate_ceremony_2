import { IsOptional, IsString } from "class-validator";

export class DrawLotteryDto {
  @IsOptional()
  @IsString()
  prizeId?: string;
}
