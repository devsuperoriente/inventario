import { PartialType } from '@nestjs/swagger';
import { CreateProductionOrderDto } from './create-order.production.dto.js';

export class UpdateProductionOrderDto extends PartialType(CreateProductionOrderDto) {}
