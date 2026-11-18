import { Controller, Get, Post, Body, Param, Delete, Put, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import { BatchsService } from '../services/batchs.service.js';
import { CreateBatchDto } from '../dto/create-batch.dto.js';
import { UpdateBatchDto } from '../dto/update-batch.dto.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { Payload } from '../../auth/models/payload.js';

@Controller('lotes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BatchsController {
  constructor(private readonly batchsService: BatchsService) {}

  @RequirePermissions('batches:create')
  @Post()
  create(@Body() createBatchDto: CreateBatchDto, @Request() req: any) {
    const payload = req.user as Payload;
    const userId = payload.sub;
    return this.batchsService.create(createBatchDto, userId);
  }

  @RequirePermissions('batches:read')
  @Get()
  findAll() {
    return this.batchsService.findAll();
  }

  @RequirePermissions('batches:read')
  @Get('existencias')
  getStockSummary() {
    return this.batchsService.getStockSummary();
  }

  @RequirePermissions('batches:read')
  @Get('producto/:productId/existencias')
  getStockByProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.batchsService.getStockByProduct(productId);
  }

  @RequirePermissions('batches:read')
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.batchsService.findOne(id);
  }

  @RequirePermissions('batches:read')
  @Get('/code/:id')
  findBatchsByCode(@Param('id') code: string) {
    return this.batchsService.getBatchByCode(code);
  }

  @RequirePermissions('batches:update')
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateBatchDto: UpdateBatchDto) {
    return this.batchsService.update(id, updateBatchDto);
  }

  @RequirePermissions('batches:delete')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.batchsService.remove(id);
  }
}
