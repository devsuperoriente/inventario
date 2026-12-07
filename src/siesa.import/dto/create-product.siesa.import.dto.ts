import { ArrayMinSize, IsArray, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ProductImportItemDto {
  @IsString()
  @MaxLength(100)
  externalId: string;

  @IsString()
  @MaxLength(100)
  reference: string;

  @IsString()
  @MaxLength(250)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  unitSiesa?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  unit?: string | null;
}

export class ImportProductsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ProductImportItemDto)
  items: ProductImportItemDto[];
}
