import { Controller, Get, Post, Body, Param, Delete, UseGuards, Put } from '@nestjs/common';
import { DetailsOrderService } from '../services/details.order.service.js';
import { CreateDetailsOrderDto } from '../dto/create-details.order.dto.js';
import { UpdateDetailsOrderDto } from '../dto/update-details.order.dto.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';

@Controller('detalle-pedidos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DetailsOrderController {
  constructor(private readonly detailsOrderService: DetailsOrderService) {}

  @RequirePermissions('details_orders:create')
  @Post()
  create(@Body() createDetailsOrderDto: CreateDetailsOrderDto) {
    return this.detailsOrderService.create(createDetailsOrderDto);
  }

  @RequirePermissions('details_orders:read')
  @Get()
  findAll() {
    return this.detailsOrderService.findAll();
  }

  @RequirePermissions('details_orders:read')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.detailsOrderService.findOne(+id);
  }

  @RequirePermissions('details_orders:update')
  @Put(':id')
  update(@Param('id') id: string, @Body() updateDetailsOrderDto: UpdateDetailsOrderDto) {
    return this.detailsOrderService.update(+id, updateDetailsOrderDto);
  }

  @RequirePermissions('details_orders:delete')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.detailsOrderService.remove(+id);
  }
}
