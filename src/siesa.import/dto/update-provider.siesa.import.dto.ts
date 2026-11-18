import { PartialType } from '@nestjs/swagger';
import { ThirdPartyImportItemDto } from './create-provider.siesa.import.dto.js';

export class UpdateThirdPartySiesaImportDto extends PartialType(ThirdPartyImportItemDto) {}
