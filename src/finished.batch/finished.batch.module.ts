import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FinishedBatchService } from './services/finished.batch.service.js';
import { FinishedBatchController } from './controllers/finished.batch.controller.js';
import { FinishedBatch } from './entities/finished.batch.entity.js';
import { ProductionOrder } from '../order.production/entities/order.production.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { RolesModule } from '../roles/roles.module.js';
import { State } from '../order.production/entities/state.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([FinishedBatch, ProductionOrder, Product, State]), RolesModule],
  controllers: [FinishedBatchController],
  providers: [FinishedBatchService],
  exports: [FinishedBatchService],
})
export class FinishedBatchModule {}
