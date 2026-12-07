import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  code: string;

  @IsNumber()
  @IsOptional()
  priceUnit: number;

  @IsNumber()
  @IsOptional()
  priceAfter: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsOptional()
  averagePrice?: number | null;

  @IsNumber()
  @IsOptional()
  stockMin: number;

  @IsNumber()
  @IsOptional()
  quantityInGrams: number;

  @IsNumber()
  @IsOptional()
  categoryId: number;

  @IsNumber()
  @IsOptional()
  unitsMeasurementId: number;

  @IsNumber()
  @IsOptional()
  providerId?: number;
}
