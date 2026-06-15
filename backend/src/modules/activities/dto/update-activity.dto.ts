import { ActivityStatus } from "@prisma/client";
import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";

export class UpdateActivityDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  name?: string;

  @IsOptional()
  themeConfig?: Record<string, unknown>;
}

export class UpdateActivityStatusDto {
  @IsEnum(ActivityStatus)
  status!: ActivityStatus;
}
