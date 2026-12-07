import { Controller, Get, Post, Body, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { InventoryMovementService } from '../services/inventory.movement.service.js';
import { CreateInventoryMovementDto } from '../dto/create-inventory.movement.dto.js';
import { UpdateInventoryMovementDto } from '../dto/update-inventory.movement.dto.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('movimientos-inventario')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class InventoryMovementController {
  constructor(private readonly inventoryMovementService: InventoryMovementService) {}

  @Post()
  @RequirePermissions('movimientos-inventario:create')
  create(@Body() createInventoryMovementDto: CreateInventoryMovementDto) {
    return this.inventoryMovementService.create(createInventoryMovementDto);
  }
  
  @Get()
  @RequirePermissions('movimientos-inventario:read')
  findAll() {
    return this.inventoryMovementService.findAll();
  }

  @Get(':id')
  @RequirePermissions('movimientos-inventario:read')
  findOne(@Param('id') id: string) {
    return this.inventoryMovementService.findOne(+id);
  }

  @Put(':id')
  @RequirePermissions('movimientos-inventario:update')
  update(@Param('id') id: string, @Body() updateInventoryMovementDto: UpdateInventoryMovementDto) {
    return this.inventoryMovementService.update(+id, updateInventoryMovementDto);
  }

  @Delete(':id')
  @RequirePermissions('movimientos-inventario:delete')
  remove(@Param('id') id: string) {
    return this.inventoryMovementService.remove(+id);
  }
}
