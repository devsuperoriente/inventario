import { Test, TestingModule } from '@nestjs/testing';
import { MovementTypeController } from './type.movement.controller.js';
import { MovementTypeService } from '../services/type.movement.service.js';

describe('TypeMovementController', () => {
  let controller: MovementTypeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MovementTypeController],
      providers: [{ provide: MovementTypeService, useValue: {} }],
    }).compile();

    controller = module.get<MovementTypeController>(MovementTypeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
