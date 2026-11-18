import { PartialType } from '@nestjs/swagger';
import { ProductImportItemDto } from './create-product.siesa.import.dto.js';

export class UpdateProductSiesaImportDto extends PartialType(ProductImportItemDto) {}
