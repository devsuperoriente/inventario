import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateMovementTypeDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
