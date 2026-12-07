import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, UseGuards } from '@nestjs/common';
import { FinishedBatchService } from '../services/finished.batch.service.js';
import { CreateFinishedBatchDto } from '../dto/create-finished.batch.dto.js';
import { UpdateFinishedBatchDto } from '../dto/update-finished.batch.dto.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('lotes-terminados')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class FinishedBatchController {
  constructor(private readonly finishedBatchService: FinishedBatchService) {}

  @Post()
  @RequirePermissions('lotes-terminados:create')
  create(@Body() createFinishedBatchDto: CreateFinishedBatchDto) {
    return this.finishedBatchService.create(createFinishedBatchDto);
  }

  @Get()
  @RequirePermissions('lotes-terminados:read')
  findAll() {
    return this.finishedBatchService.findAll();
  }

  @Get(':id')
  @RequirePermissions('lotes-terminados:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.finishedBatchService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('lotes-terminados:update')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateFinishedBatchDto: UpdateFinishedBatchDto) {
    return this.finishedBatchService.update(id, updateFinishedBatchDto);
  }

  @Delete(':id')
  @RequirePermissions('lotes-terminados:delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.finishedBatchService.remove(id);
  }
}
