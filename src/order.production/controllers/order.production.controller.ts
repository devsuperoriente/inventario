import { Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { ProductionOrderService } from '../services/order.production.service.js';
import { CreateProductionOrderDto } from '../dto/create-order.production.dto.js';
import { UpdateProductionOrderDto } from '../dto/update-order.production.dto.js';
import { FinalizeProductionOrderDto } from '../dto/finalize-production-order.dto.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { Payload } from '../../auth/models/payload.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('ordenes-produccion')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ProductionOrderController {
  constructor(private readonly productionOrderService: ProductionOrderService) {}

  @Post()
  @RequirePermissions('ordenes-produccion:create')
  create(@Body() createOrderProductionDto: CreateProductionOrderDto, @Request() req: any) {
    const payload = req.user as Payload;
    const userId = payload.sub;
    return this.productionOrderService.create(createOrderProductionDto, userId);
  }

  @Get()
  @RequirePermissions('ordenes-produccion:read')
  findAll() {
    return this.productionOrderService.findAll();
  }

  @Get(':id/insumos-requeridos')
  @RequirePermissions('ordenes-produccion:read')
  findRequiredMaterials(@Param('id', ParseIntPipe) id: number) {
    return this.productionOrderService.findRequiredMaterials(id);
  }

  @Post(':id/consumos-materia-prima')
  @RequirePermissions('ordenes-produccion:consume')
  consumeRequiredMaterials(@Param('id', ParseIntPipe) id: number) {
    return this.productionOrderService.consumeRequiredMaterials(id);
  }

  @Get(':id')
  @RequirePermissions('ordenes-produccion:read')
  findOne(@Param('id') id: string) {
    return this.productionOrderService.findOne(+id);
  }

  @Put(':id')
  @RequirePermissions('ordenes-produccion:update')
  update(@Param('id') id: string, @Body() updateOrderProductionDto: UpdateProductionOrderDto) {
    return this.productionOrderService.update(+id, updateOrderProductionDto);
  }

  @Put(':id/productos-terminados')
  @RequirePermissions('ordenes-produccion:update')
  updateWhithProductFinished(@Param('id', ParseIntPipe) id: number, @Body() finalizeProductionOrderDto: FinalizeProductionOrderDto) {
    return this.productionOrderService.updateWhithProductFinished(id, finalizeProductionOrderDto);
  }

  @Delete(':id')
  @RequirePermissions('ordenes-produccion:delete')
  remove(@Param('id') id: string) {
    return this.productionOrderService.remove(+id);
  }
}
