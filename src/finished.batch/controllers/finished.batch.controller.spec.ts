import { Test, TestingModule } from '@nestjs/testing';
import { FinishedBatchController } from './finished.batch.controller.js';
import { FinishedBatchService } from '../services/finished.batch.service.js';

describe('FinishedBatchController', () => {
  let controller: FinishedBatchController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FinishedBatchController],
      providers: [
        {
          provide: FinishedBatchService,
          useValue: {
            create: vi.fn(),
            findAll: vi.fn(),
            findOne: vi.fn(),
            update: vi.fn(),
            remove: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<FinishedBatchController>(FinishedBatchController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
