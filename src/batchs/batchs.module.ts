import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BatchsService } from './services/batchs.service.js';
import { BatchsController } from './controllers/batchs.controller.js';
import { Batch } from './entities/batch.entity.js';
import { Provider } from '../providers/entities/provider.entity.js';
import { RolesModule } from '../roles/roles.module.js';
import { InventoryMovement } from '../inventory.movement/entities/inventory.movement.entity.js';
import { MovementType } from '../inventory.movement/entities/type.movement.entity.js';
import { IsValidConservationTemperatureConstraint } from '../utils/validators/is-valid-conservation-temperature.validator.js';
import { SiesaModule } from '../siesa/siesa.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Batch, Provider, InventoryMovement, MovementType]), RolesModule, SiesaModule],
  controllers: [BatchsController],
  providers: [BatchsService, IsValidConservationTemperatureConstraint],
  exports: [BatchsService],
})
export class BatchsModule {}
