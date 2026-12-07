import { PartialType } from '@nestjs/swagger';
import { ProviderImportItemDto } from './create-provider.siesa.import.dto.js';

export class UpdateThirdPartySiesaImportDto extends PartialType(ProviderImportItemDto) {}
