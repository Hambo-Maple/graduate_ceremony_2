import { IsOptional, IsString, MaxLength } from "class-validator";

export class CreateActivityDto {
  @IsString()
  @MaxLength(80)
  name!: string;

  @IsOptional()
  themeConfig?: Record<string, unknown>;
}
