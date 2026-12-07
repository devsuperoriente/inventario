import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { MovementTypeService } from '../services/type.movement.service.js';
import { CreateMovementTypeDto } from '../dto/create-type.movement.dto.js';
import { UpdateMovementTypeDto } from '../dto/update-type.movement.dto.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';

@Controller('tipos-movimiento')
export class MovementTypeController {
  constructor(private readonly typeMovementService: MovementTypeService) {}

  @Post()
  create(@Body() createTypeMovementDto: CreateMovementTypeDto) {
    return this.typeMovementService.create(createTypeMovementDto);
  }

  @Get()
  findAll() {
    return this.typeMovementService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.typeMovementService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateTypeMovementDto: UpdateMovementTypeDto) {
    return this.typeMovementService.update(+id, updateTypeMovementDto);
  }

  @RequirePermissions('type_movements:delete')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.typeMovementService.remove(+id);
  }
}
