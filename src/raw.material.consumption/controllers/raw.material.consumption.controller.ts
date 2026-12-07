import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { RawMaterialConsumptionService } from '../services/raw.material.consumption.service.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('materia-prima')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class RawMaterialConsumptionController {
  constructor(private readonly rawMaterialConsumptionService: RawMaterialConsumptionService) {}
  
  @Get()
  @RequirePermissions('materia-prima::read')
  findAll() {
    return this.rawMaterialConsumptionService.findAll();
  }

  @Get(':id')
  @RequirePermissions('materia-prima::read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rawMaterialConsumptionService.findOne(id);
  }

  @Get('/ordenes-produccion/:id')
  @RequirePermissions('materia-prima::read')
  getMaterialConsumptionByOrderProduction(@Param('id', ParseIntPipe) id: number) {
    return this.rawMaterialConsumptionService.getMaterialConsumptionByOrderProduction(id);
  }
}
