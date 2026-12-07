import { Controller, Get, Post, Body, Param, Delete, Put, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import { BatchsService } from '../services/batchs.service.js';
import { CreateBatchDto } from '../dto/create-batch.dto.js';
import { UpdateBatchDto } from '../dto/update-batch.dto.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { Payload } from '../../auth/models/payload.js';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('lotes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class BatchsController {
  constructor(private readonly batchsService: BatchsService) {}

  @Post()
  @RequirePermissions('lotes:create')
  create(@Body() createBatchDto: CreateBatchDto, @Request() req: any) {
    const payload = req.user as Payload;
    const userId = payload.sub;
    return this.batchsService.create(createBatchDto, userId);
  }

  @Post('sin-siesa')
  @RequirePermissions('lotes:create')
  createWithoutSiesa(@Body() createBatchDto: CreateBatchDto, @Request() req: any) {
    const payload = req.user as Payload;
    const userId = payload.sub;
    return this.batchsService.createWithoutSiesa(createBatchDto, userId);
  }

  @Get()
  @RequirePermissions('lotes:read')
  findAll() {
    return this.batchsService.findAll();
  }

  @Get('existencias')
  @RequirePermissions('lotes:read')
  getStockSummary() {
    return this.batchsService.getStockSummary();
  }

  @Get('producto/:productId/existencias')
  @RequirePermissions('lotes:read')
  getStockByProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.batchsService.getStockByProduct(productId);
  }

  @Get(':id')
  @RequirePermissions('lotes:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.batchsService.findOne(id);
  }

  @Get('/code/:id')
  @RequirePermissions('lotes:read')
  findBatchsByCode(@Param('id') code: string) {
    return this.batchsService.getBatchByCode(code);
  }

  @Put(':id')
  @RequirePermissions('lotes:update')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateBatchDto: UpdateBatchDto) {
    return this.batchsService.update(id, updateBatchDto);
  }

  @Delete(':id')
  @RequirePermissions('lotes:delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.batchsService.remove(id);
  }
}
