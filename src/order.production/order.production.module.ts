import { Module } from '@nestjs/common';
import { ProductionOrderService } from './services/order.production.service.js';
import { ProductionOrderController } from './controllers/order.production.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductionOrder } from './entities/order.production.entity.js';
import { Recipe } from '../recipe/entities/recipe.entity.js';
import { State } from './entities/state.entity.js';
import { StateController } from './controllers/state.controller.js';
import { StateService } from './services/state.service.js';
import { RolesModule } from '../roles/roles.module.js';
import { RawMaterialConsumption } from '../raw.material.consumption/entities/raw.material.consumption.entity.js';
import { Batch } from '../batchs/entities/batch.entity.js';
import { InventoryMovement } from '../inventory.movement/entities/inventory.movement.entity.js';
import { MovementType } from '../inventory.movement/entities/type.movement.entity.js';
import { FinishedBatchModule } from '../finished.batch/finished.batch.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProductionOrder, State, Recipe, RawMaterialConsumption, Batch, InventoryMovement, MovementType]), RolesModule, FinishedBatchModule],
  controllers: [ProductionOrderController, StateController],
  providers: [ProductionOrderService, StateService],
  exports: [ProductionOrderService, StateService],
})
export class OrderProductionModule {}
