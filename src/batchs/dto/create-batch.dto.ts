import { Type } from 'class-transformer';
import { IsBoolean, IsDate, IsDecimal, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';
import { ConservationMethod } from '../enums/conservation-method.enum.js';
import { QualityStatus } from '../enums/quality-status.enum.js';
import { IsValidConservationTemperature } from '../../utils/validators/is-valid-conservation-temperature.validator.js';

export class CreateBatchDto {
  @IsString()
  @IsOptional()
  code?: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  quantityInitial: number;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  quantityAvailable?: number;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  entryDate?: Date;

  @Type(() => Date)
  @IsDate()
  expirationDate: Date;

  @IsNotEmpty()
  @IsEnum(ConservationMethod)
  conservationMethod: ConservationMethod;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsOptional()
  @IsValidConservationTemperature()
  temperature1?: number | null;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsOptional()
  @IsValidConservationTemperature()
  temperature2?: number | null;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsOptional()
  @IsValidConservationTemperature()
  temperature3?: number | null;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsOptional()
  @IsValidConservationTemperature()
  averageTemperature?: number | null;

  @IsOptional()
  @IsBoolean()
  organolepticCharacteristics?: boolean;

  @IsOptional()
  @IsBoolean()
  qualityCertificate?: boolean;

  @IsOptional()
  @IsBoolean()
  packagingCharacteristics?: boolean;

  @IsOptional()
  @IsBoolean()
  transportCharacteristics?: boolean;

  @IsNotEmpty()
  @IsEnum(QualityStatus)
  qualityStatus: QualityStatus;

  @IsString()
  @IsOptional()
  observation?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @Type(() => Number)
  @IsNumber()
  productId: number;

  @Type(() => Number)
  @IsNumber()
  providerId: number;

  @IsOptional()
  @IsNumber()
  priceUnitInGrOrMl?: number;

  @IsOptional()
  @IsNumber()
  priceUnitInKgOrL?: number;

  @IsOptional()
  @IsNumber()
  priceTotal?: number;
}
