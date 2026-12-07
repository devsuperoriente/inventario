import { Controller, Get, Post, Body, Param, Delete, UseGuards, Put } from '@nestjs/common';
import { OrderDetailService as OrderDetailService } from '../services/details.order.service.js';
import { CreateOrderDetailDto } from '../dto/create-details.order.dto.js';
import { UpdateOrderDetailDto } from '../dto/update-details.order.dto.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('detalle-pedidos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrderDetailController {
  constructor(private readonly detailsOrderService: OrderDetailService) {}

  @Post()
  @RequirePermissions('detalle-pedidos:create')
  create(@Body() createDetailsOrderDto: CreateOrderDetailDto) {
    return this.detailsOrderService.create(createDetailsOrderDto);
  }

  @Get()
  @RequirePermissions('detalle-pedidos:read')
  findAll() {
    return this.detailsOrderService.findAll();
  }

  @Get(':id')
  @RequirePermissions('detalle-pedidos:read')
  findOne(@Param('id') id: string) {
    return this.detailsOrderService.findOne(+id);
  }

  @Put(':id')
  @RequirePermissions('detalle-pedidos:update')
  update(@Param('id') id: string, @Body() updateDetailsOrderDto: UpdateOrderDetailDto) {
    return this.detailsOrderService.update(+id, updateDetailsOrderDto);
  }

  @Delete(':id')
  @RequirePermissions('detalle-pedidos:delete')
  remove(@Param('id') id: string) {
    return this.detailsOrderService.remove(+id);
  }
}
