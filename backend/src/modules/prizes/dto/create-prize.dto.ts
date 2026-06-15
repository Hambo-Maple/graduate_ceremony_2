import { IsInt, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class CreatePrizeDto {
  @IsString()
  @MaxLength(50)
  name!: string;

  @IsInt()
  @Min(1)
  winnerCount!: number;

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}
