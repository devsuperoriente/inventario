import { ArrayMinSize, IsArray, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ThirdPartyImportItemDto {
  @IsString()
  @MaxLength(100)
  nit: string;

  @IsString()
  @MaxLength(250)
  name: string;
}

export class ImportThirdPartyDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ThirdPartyImportItemDto)
  items: ThirdPartyImportItemDto[];
}
