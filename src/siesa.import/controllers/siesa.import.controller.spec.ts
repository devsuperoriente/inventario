import { Test, TestingModule } from '@nestjs/testing';
import { SiesaImportController } from './siesa.import.controller.js';
import { SiesaImportService } from '../services/siesa.import.service.js';

describe('SiesaImportController', () => {
  let controller: SiesaImportController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SiesaImportController],
      providers: [SiesaImportService],
    }).compile();

    controller = module.get<SiesaImportController>(SiesaImportController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
