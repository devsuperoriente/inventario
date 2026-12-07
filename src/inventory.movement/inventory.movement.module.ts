import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryMovementService } from './services/inventory.movement.service.js';
import { InventoryMovementController } from './controllers/inventory.movement.controller.js';
import { InventoryMovement } from './entities/inventory.movement.entity.js';
import { MovementType } from './entities/type.movement.entity.js';
import { MovementTypeController } from './controllers/type.movement.controller.js';
import { MovementTypeService } from './services/type.movement.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([InventoryMovement, MovementType])],
  controllers: [InventoryMovementController, MovementTypeController],
  providers: [InventoryMovementService, MovementTypeService],
  exports: [InventoryMovementService, MovementTypeService],
})
export class InventoryMovementModule {}
