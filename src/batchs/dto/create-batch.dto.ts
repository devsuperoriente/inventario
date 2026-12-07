import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsBoolean, IsDate, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, ValidateNested } from 'class-validator';
import { ConservationMethod } from '../enums/conservation-method.enum.js';
import { QualityStatus } from '../enums/quality-status.enum.js';
import { IsValidConservationTemperature } from '../../utils/validators/is-valid-conservation-temperature.validator.js';

export class CreateBatchProductDto {
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  productId: number;

  @IsString()
  @IsNotEmpty({ message: 'El código de la factura es obligatorio' })
  @MaxLength(100, { message: 'El codigo de la factura no puede superar los 100 caracteres' })
  invoiceCode: string;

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
  @IsOptional()
  priceUnitInGrOrMl?: number;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  priceUnitInGrOrMlWithTax?: number;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  priceUnitInKgOrL?: number;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  priceTotal?: number;
}

export class CreateBatchDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  code: string;

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  providerId: number;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  entryDate?: Date;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateBatchProductDto)
  products: CreateBatchProductDto[];
}
