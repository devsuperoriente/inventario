import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { MeasurementUnitService } from '../services/units.measurement.service.js';
import { CreateMeasurementUnitDto } from '../dto/create-units.measurement.dto.js';
import { UpdateMeasurementUnitDto } from '../dto/update-units.measurement.dto.js';

@Controller('unidades-medida')
export class MeasurementUnitController {
  constructor(private readonly measurementUnitService: MeasurementUnitService) {}

  @Post()
  create(@Body() createUnitsMeasurementDto: CreateMeasurementUnitDto) {
    return this.measurementUnitService.create(createUnitsMeasurementDto);
  }

  @Get()
  findAll() {
    return this.measurementUnitService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.measurementUnitService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateUnitsMeasurementDto: UpdateMeasurementUnitDto) {
    return this.measurementUnitService.update(+id, updateUnitsMeasurementDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.measurementUnitService.remove(+id);
  }
}
