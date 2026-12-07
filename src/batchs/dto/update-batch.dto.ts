import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';
import { CreateBatchProductDto } from './create-batch.dto.js';

export class UpdateBatchDto extends PartialType(CreateBatchProductDto) {
  @IsString()
  @IsOptional()
  code?: string;

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  @IsOptional()
  providerId?: number;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  entryDate?: Date;
}
