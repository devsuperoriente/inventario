import { Controller, Get, Post, Body, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { InventoryMovementService } from '../services/inventory.movement.service.js';
import { CreateInventoryMovementDto } from '../dto/create-inventory.movement.dto.js';
import { UpdateInventoryMovementDto } from '../dto/update-inventory.movement.dto.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';

@Controller('movimientos-inventario')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InventoryMovementController {
  constructor(private readonly inventoryMovementService: InventoryMovementService) {}

  @RequirePermissions('inventory_movements:create')
  @Post()
  create(@Body() createInventoryMovementDto: CreateInventoryMovementDto) {
    return this.inventoryMovementService.create(createInventoryMovementDto);
  }

  @RequirePermissions('inventory_movements:read')
  @Get()
  findAll() {
    return this.inventoryMovementService.findAll();
  }

  @RequirePermissions('inventory_movements:read')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.inventoryMovementService.findOne(+id);
  }

  @RequirePermissions('inventory_movements:update')
  @Put(':id')
  update(@Param('id') id: string, @Body() updateInventoryMovementDto: UpdateInventoryMovementDto) {
    return this.inventoryMovementService.update(+id, updateInventoryMovementDto);
  }

  @RequirePermissions('inventory_movements:delete')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.inventoryMovementService.remove(+id);
  }
}
