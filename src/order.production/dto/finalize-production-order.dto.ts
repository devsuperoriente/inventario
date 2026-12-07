import { Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional, IsPositive, IsString, MaxLength } from 'class-validator';

export class FinalizeProductionOrderDto {
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  quantityProduced: number;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  productionDate?: Date;

  @Type(() => Date)
  @IsDate()
  expirationDate: Date;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  observation?: string | null;
}
