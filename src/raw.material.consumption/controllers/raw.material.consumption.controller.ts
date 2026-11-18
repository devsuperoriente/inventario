import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { RawMaterialConsumptionService } from '../services/raw.material.consumption.service.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';

@Controller('materia-prima')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RawMaterialConsumptionController {
  constructor(private readonly rawMaterialConsumptionService: RawMaterialConsumptionService) {}

  @RequirePermissions('raw_material_consumption:read')
  @Get()
  findAll() {
    return this.rawMaterialConsumptionService.findAll();
  }

  @RequirePermissions('raw_material_consumption:read')
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rawMaterialConsumptionService.findOne(id);
  }

  @RequirePermissions('raw_material_consumption:read')
  @Get('/ordenes-produccion/:id')
  getMaterialConsumptionByOrderProduction(@Param('id', ParseIntPipe) id: number) {
    return this.rawMaterialConsumptionService.getMaterialConsumptionByOrderProduction(id);
  }
}
