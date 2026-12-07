import { Test, TestingModule } from '@nestjs/testing';
import { ProductionOrderController } from './order.production.controller.js';
import { ProductionOrderService } from '../services/order.production.service.js';

describe('OrderProductionController', () => {
  let controller: ProductionOrderController;
  const consumeRequiredMaterials = vi.fn();
  const updateWhithProductFinished = vi.fn();

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductionOrderController],
      providers: [
        {
          provide: ProductionOrderService,
          useValue: {
            create: vi.fn(),
            findAll: vi.fn(),
            findOne: vi.fn(),
            update: vi.fn(),
            remove: vi.fn(),
            consumeRequiredMaterials,
            updateWhithProductFinished,
          },
        },
      ],
    }).compile();

    controller = module.get<ProductionOrderController>(ProductionOrderController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('registers material consumption for a production order', async () => {
    await controller.consumeRequiredMaterials(7);

    expect(consumeRequiredMaterials).toHaveBeenCalledWith(7);
  });

  it('finalizes a production order and creates its finished batch', async () => {
    const finalizeData = {
      quantityProduced: 8,
      expirationDate: new Date('2026-11-15T10:00:00.000Z'),
    };

    await controller.updateWhithProductFinished(7, finalizeData);

    expect(updateWhithProductFinished).toHaveBeenCalledWith(7, finalizeData);
  });
});
