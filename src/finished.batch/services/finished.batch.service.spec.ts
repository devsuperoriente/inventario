import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { FinishedBatch } from '../entities/finished.batch.entity.js';
import { ProductionOrder } from '../../order.production/entities/order.production.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { State } from '../../order.production/entities/state.entity.js';
import { FinishedBatchService } from './finished.batch.service.js';

describe('FinishedBatchService', () => {
  let service: FinishedBatchService;
  let repository: {
    manager: { transaction: ReturnType<typeof vi.fn> };
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };
  let productionOrderRepository: { findOne: ReturnType<typeof vi.fn>; findOneBy: ReturnType<typeof vi.fn>; save: ReturnType<typeof vi.fn> };
  let productRepository: { findOneBy: ReturnType<typeof vi.fn> };
  let stateRepository: { findOneBy: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    repository = {
      manager: { transaction: vi.fn() },
      find: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn((finishedBatch) => finishedBatch),
      save: vi.fn(),
      remove: vi.fn(),
    };
    productionOrderRepository = { findOne: vi.fn(), findOneBy: vi.fn(), save: vi.fn() };
    productRepository = { findOneBy: vi.fn() };
    stateRepository = { findOneBy: vi.fn() };
    const manager = {
      getRepository: vi.fn((entity) => {
        if (entity === ProductionOrder) return productionOrderRepository;
        if (entity === State) return stateRepository;
        return repository;
      }),
    };
    repository.manager.transaction.mockImplementation((callback) => callback(manager));

    const module: TestingModule = await Test.createTestingModule({
      providers: [FinishedBatchService, { provide: getRepositoryToken(FinishedBatch), useValue: repository }, { provide: getRepositoryToken(ProductionOrder), useValue: productionOrderRepository }, { provide: getRepositoryToken(Product), useValue: productRepository }],
    }).compile();

    service = module.get<FinishedBatchService>(FinishedBatchService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('finalizes the production order and creates its batch in one transaction', async () => {
    const productionDate = new Date('2024-12-31T12:00:00.000Z');
    const productionOrder = { id: 8, state: { id: 4, name: 'EN PRODUCCION' }, product: { id: 3 } };
    const finalizedState = { id: 5, name: 'FINALIZADA' };
    const product = { id: 3 };
    const finishedBatch = { id: 1, codeBatch: '366', productionDate, productionOrder, product };
    productionOrderRepository.findOne.mockResolvedValue(productionOrder);
    productionOrderRepository.save.mockImplementation(async (order) => order);
    stateRepository.findOneBy.mockResolvedValue(finalizedState);
    productRepository.findOneBy.mockResolvedValue(product);
    repository.save.mockResolvedValue(finishedBatch);
    repository.findOne.mockResolvedValue(finishedBatch);

    await expect(
      service.create({
        productionOrderId: 8,
        productId: 3,
        quantityProduced: 12,
        productionDate,
        expirationDate: new Date('2025-01-30T12:00:00.000Z'),
      }),
    ).resolves.toBe(finishedBatch);
    expect(repository.manager.transaction).toHaveBeenCalledOnce();
    expect(productionOrderRepository.save).toHaveBeenCalledWith(expect.objectContaining({ state: finalizedState }));
    expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({ codeBatch: '366', productionDate, productionOrder, product }));
    expect(productionOrderRepository.save.mock.invocationCallOrder[0]).toBeLessThan(repository.save.mock.invocationCallOrder[0]);
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id: 1 },
      relations: { productionOrder: { state: true }, product: true },
    });
  });

  it('uses the current date when the production date is omitted', async () => {
    const productionDate = new Date('2025-01-01T10:00:00.000Z');
    productionOrderRepository.findOne.mockResolvedValue({ id: 8, state: { id: 4 }, product: { id: 3 } });
    productionOrderRepository.save.mockImplementation(async (order) => order);
    stateRepository.findOneBy.mockResolvedValue({ id: 5, name: 'FINALIZADA' });
    productRepository.findOneBy.mockResolvedValue({ id: 3 });
    repository.save.mockResolvedValue({ id: 1 });
    repository.findOne.mockResolvedValue({ id: 1 });

    vi.useFakeTimers();
    vi.setSystemTime(productionDate);
    try {
      await service.create({
        productionOrderId: 8,
        productId: 3,
        quantityProduced: 12,
        expirationDate: new Date('2025-01-30T12:00:00.000Z'),
      });
    } finally {
      vi.useRealTimers();
    }

    expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({ codeBatch: '001', productionDate }));
  });

  it('updates the Julian day when the production date changes', async () => {
    const finishedBatch = {
      id: 1,
      codeBatch: '366',
      productionDate: new Date('2024-12-31T12:00:00.000Z'),
      productionOrder: { id: 8 },
      product: { id: 3 },
    };
    repository.findOne.mockResolvedValue(finishedBatch);
    repository.save.mockResolvedValue(finishedBatch);

    await service.update(1, { productionDate: new Date('2025-01-01T12:00:00.000Z') });

    expect(repository.save).toHaveBeenCalledWith(expect.objectContaining({ codeBatch: '001' }));
  });

  it('throws when the requested batch does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findOne(404)).rejects.toThrow(NotFoundException);
  });
});
