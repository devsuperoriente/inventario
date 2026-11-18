import { Test, TestingModule } from '@nestjs/testing';
import { SiesaImportService } from '../siesa.import.service.js';

describe('SiesaImportService', () => {
  let service: SiesaImportService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SiesaImportService],
    }).compile();

    service = module.get<SiesaImportService>(SiesaImportService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
