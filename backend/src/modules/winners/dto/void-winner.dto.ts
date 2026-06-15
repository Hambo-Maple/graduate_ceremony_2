import { IsBoolean, IsOptional } from "class-validator";

export class VoidWinnerDto {
  @IsOptional()
  @IsBoolean()
  allowRedraw?: boolean;
}
