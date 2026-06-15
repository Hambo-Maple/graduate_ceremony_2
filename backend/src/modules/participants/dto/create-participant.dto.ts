import { IsString, MaxLength, MinLength } from "class-validator";

export class CreateParticipantDto {
  @IsString()
  @MinLength(1)
  @MaxLength(30)
  nickname!: string;

  @IsString()
  @MinLength(7)
  @MaxLength(20)
  phone!: string;
}
