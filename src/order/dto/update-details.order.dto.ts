import { PartialType } from '@nestjs/swagger';
import { CreateOrderDetailDto } from './create-details.order.dto.js';

export class UpdateOrderDetailDto extends PartialType(CreateOrderDetailDto) {}
