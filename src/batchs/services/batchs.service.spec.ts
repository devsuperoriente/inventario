import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BatchsService } from './batchs.service.js';
import { Batch } from '../entities/batch.entity.js';
import { CreateBatchDto } from '../dto/create-batch.dto.js';
import { InventoryMovement } from '../../inventory.movement/entities/inventory.movement.entity.js';
import { MovementType } from '../../inventory.movement/entities/type.movement.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { ConservationMethod } from '../enums/conservation-method.enum.js';
import { QualityStatus } from '../enums/quality-status.enum.js';
import { SiesaService } from '../../siesa/services/siesa.service.js';
import { SiesaPurchaseMapper } from '../../siesa/mappers/siesa-purchase.mapper.js';

describe('BatchsService', () => {
  let service: BatchsService;
  let siesaService: { ejecutarImportacionEstandar: ReturnType<typeof vi.fn> };
  let purchaseInputs: unknown[];
  let repository: {
    manager: { transaction: ReturnType<typeof vi.fn> };
    create: ReturnType<typeof vi.fn>;
    createQueryBuilder: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    merge: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    vi.restoreAllMocks();
    purchaseInputs = [];
    repository = {
      manager: { transaction: vi.fn() },
      create: vi.fn(),
      createQueryBuilder: vi.fn(),
      find: vi.fn(),
      findOne: vi.fn(),
      save: vi.fn(),
      merge: vi.fn(),
      remove: vi.fn(),
    };
    siesaService = { ejecutarImportacionEstandar: vi.fn().mockResolvedValue({ ok: true }) };
    vi.spyOn(SiesaPurchaseMapper, 'toSiesaPayload').mockImplementation((input) => {
      purchaseInputs.push(input);
      return { Inicial: [], Documentos: [], Movimientos: [], Final: [] };
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [BatchsService, { provide: getRepositoryToken(Batch), useValue: repository }, { provide: SiesaService, useValue: siesaService }],
    }).compile();

    service = module.get<BatchsService>(BatchsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('finds all batches', async () => {
    const batches = [{ id: 1, code: 'BATCH-1' }];
    repository.find.mockResolvedValue(batches);

    await expect(service.findAll()).resolves.toBe(batches);
    expect(repository.find).toHaveBeenCalledWith({
      relations: { product: true, provider: true },
    });
  });

  it('summarizes positive stock by product using available batch balances', async () => {
    const queryBuilder = {
      innerJoin: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      groupBy: vi.fn().mockReturnThis(),
      addGroupBy: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      getRawMany: vi.fn().mockResolvedValue([
        {
          productoId: '12',
          producto: 'Caramelo proceso amonio Levapan x5000g',
          unidad: 'g',
          cantidadDisponible: '60005.00',
        },
        {
          productoId: '20',
          producto: 'Pandequeso',
          unidad: 'unidad',
          cantidadDisponible: '500.00',
        },
      ]),
    };
    repository.createQueryBuilder.mockReturnValue(queryBuilder);

    await expect(service.getStockSummary()).resolves.toEqual({
      existencias: [
        {
          productoId: 12,
          producto: 'Caramelo proceso amonio Levapan x5000g',
          unidad: 'g',
          cantidadDisponible: '60005.00',
        },
        {
          productoId: 20,
          producto: 'Pandequeso',
          unidad: 'unidad',
          cantidadDisponible: '500.00',
        },
      ],
    });
    expect(queryBuilder.where).toHaveBeenCalledWith('batch.quantityAvailable > 0');
    expect(queryBuilder.addSelect).toHaveBeenCalledWith('SUM(batch.quantityAvailable)', 'cantidadDisponible');
    expect(queryBuilder.groupBy).toHaveBeenCalledWith('product.id');
  });

  it('lists product batches ordered by expiration date', async () => {
    const batches = [
      {
        id: 3,
        code: 'L-000003',
        entryDate: new Date('2026-01-01'),
        expirationDate: new Date('2026-02-01'),
        quantityInitial: '10.00',
        quantityAvailable: '4.00',
        provider: { name: 'Proveedor A' },
        product: { name: 'Harina', unitsMeasurement: { abbreviation: 'g' } },
      },
    ];
    repository.find.mockResolvedValue(batches);

    await expect(service.getStockByProduct(12)).resolves.toEqual({
      productoId: 12,
      producto: 'Harina',
      unidad: 'g',
      lotes: [
        {
          id: 3,
          codigo: 'L-000003',
          proveedor: 'Proveedor A',
          fechaIngreso: batches[0].entryDate,
          fechaVencimiento: batches[0].expirationDate,
          cantidadInicial: '10.00',
          cantidadDisponible: '4.00',
        },
      ],
    });
    expect(repository.find).toHaveBeenCalledWith({
      where: { product: { id: 12 } },
      relations: { product: { unitsMeasurement: true }, provider: true },
      order: { expirationDate: 'ASC', entryDate: 'ASC' },
    });
  });

  it('creates batches for multiple products and imports one Siesa document', async () => {
    const createBatchDto = {
      code: 'L-000001',
      entryDate: new Date('2026-01-01'),
      providerId: 5,
      products: [
        {
          expirationDate: new Date('2026-02-01'),
          quantityInitial: 12,
          productId: 4,
          priceUnitInGrOrMl: 2,
          conservationMethod: ConservationMethod.REFRIGERACION,
          qualityStatus: QualityStatus.ACEPTADO,
        },
        {
          expirationDate: new Date('2026-03-01'),
          quantityInitial: 3,
          productId: 9,
          priceUnitInGrOrMl: 2,
          conservationMethod: ConservationMethod.CONGELADO,
          qualityStatus: QualityStatus.ACEPTADO,
        },
      ],
    } satisfies CreateBatchDto;
    let batchId = 0;
    const batchRepository = {
      create: vi.fn((value) => value),
      save: vi.fn(async (value) => ({ id: ++batchId, ...value })),
    };
    const inventoryMovementsRepository = {
      create: vi.fn((value) => value),
      save: vi.fn(async (value) => value),
    };
    const typeMovementsRepository = {
      findOne: vi.fn().mockResolvedValue({ id: 6, name: 'ENTRADA', isActive: true }),
    };
    const productRepository = {
      findOne: vi.fn(async ({ where }: { where: { id: number } }) => ({
        id: where.id,
        code: `P-${where.id}`,
        quantityInGrams: 1,
        priceUnit: 2,
        abbreviationUnitSiesa: 'kg',
      })),
      save: vi.fn(),
    };
    const providerRepository = {
      findOne: vi.fn().mockResolvedValue({ id: 5, nit: '900123456' }),
    };
    repository.manager.transaction.mockImplementation((callback) =>
      callback({
        getRepository: (entity: typeof Batch | typeof Product | typeof InventoryMovement | typeof MovementType) => {
          if (entity === Batch) return batchRepository;
          if (entity === Product) return productRepository;
          if (entity === InventoryMovement) return inventoryMovementsRepository;
          if (entity === MovementType) return typeMovementsRepository;
          return providerRepository;
        },
      }),
    );

    await expect(service.create(createBatchDto, 7)).resolves.toMatchObject([
      { id: 1, code: 'L-000001', quantityInitial: 12, product: { id: 4 } },
      { id: 2, code: 'L-000001', quantityInitial: 3, product: { id: 9 } },
    ]);
    expect(typeMovementsRepository.findOne).toHaveBeenCalledWith({
      where: { name: 'ENTRADA', isActive: true },
    });
    expect(inventoryMovementsRepository.save).toHaveBeenCalledTimes(2);
    expect(purchaseInputs[0]).toEqual({
      fecha: createBatchDto.entryDate,
      nitProveedor: '900123456',
      lote: 'L-000001',
      items: [
        { referencia: 'P-4', unidad: 'KG  ', cantidad: 0.012, valorBruto: '24' },
        { referencia: 'P-9', unidad: 'KG  ', cantidad: 0.003, valorBruto: '6' },
      ],
    });
    expect(siesaService.ejecutarImportacionEstandar).toHaveBeenCalledOnce();
  });

  it('creates batches without importing them to Siesa', async () => {
    const batchRepository = {
      create: vi.fn((value) => value),
      save: vi.fn(async (value) => value),
    };
    const inventoryMovementsRepository = {
      create: vi.fn((value) => value),
      save: vi.fn(async (value) => value),
    };
    const typeMovementsRepository = {
      findOne: vi.fn().mockResolvedValue({ id: 6, name: 'ENTRADA', isActive: true }),
    };
    const productRepository = {
      findOne: vi.fn(async ({ where }: { where: { id: number } }) => ({
        id: where.id,
        code: `P-${where.id}`,
        quantityInGrams: 1,
        priceUnit: 2,
      })),
      save: vi.fn(),
    };
    const providerRepository = {
      findOne: vi.fn().mockResolvedValue({ id: 5, nit: '900123456' }),
    };
    repository.manager.transaction.mockImplementation((callback) =>
      callback({
        getRepository: (entity: typeof Batch | typeof Product | typeof InventoryMovement | typeof MovementType) => {
          if (entity === Batch) return batchRepository;
          if (entity === Product) return productRepository;
          if (entity === InventoryMovement) return inventoryMovementsRepository;
          if (entity === MovementType) return typeMovementsRepository;
          return providerRepository;
        },
      }),
    );

    const result = await service.createWithoutSiesa(
      {
        code: 'L-000005',
        providerId: 5,
        products: [
          {
            productId: 4,
            quantityInitial: 12,
            expirationDate: new Date('2026-02-01'),
            conservationMethod: ConservationMethod.REFRIGERACION,
            qualityStatus: QualityStatus.ACEPTADO,
          },
          {
            productId: 9,
            quantityInitial: 3,
            expirationDate: new Date('2026-03-01'),
            conservationMethod: ConservationMethod.CONGELADO,
            qualityStatus: QualityStatus.ACEPTADO,
          },
        ],
      },
      7,
    );

    expect(result).toHaveLength(2);
    expect(inventoryMovementsRepository.save).toHaveBeenCalledTimes(2);
    expect(siesaService.ejecutarImportacionEstandar).not.toHaveBeenCalled();
    expect(purchaseInputs).toHaveLength(0);
  });

  it('updates the product prices from the newly created batch', async () => {
    const createBatchDto = {
      code: 'L-000002',
      providerId: 5,
      products: [
        {
          quantityInitial: 1,
          expirationDate: new Date('2026-02-01'),
          conservationMethod: ConservationMethod.REFRIGERACION,
          qualityStatus: QualityStatus.ACEPTADO,
          productId: 4,
          priceUnitInGrOrMl: 2,
        },
      ],
    } satisfies CreateBatchDto;
    const batchRepository = {
      create: vi.fn((value) => value),
      save: vi.fn(async (value) => ({ id: 1, ...value })),
    };
    const productRepository = {
      findOne: vi.fn().mockResolvedValue({
        id: 4,
        code: 'P-4',
        abbreviationUnitSiesa: 'g',
        quantityInGrams: 10,
        priceUnit: 1.5,
      }),
      save: vi.fn(),
    };
    const providerRepository = {
      findOne: vi.fn().mockResolvedValue({ id: 5, nit: '900123456' }),
    };
    const inventoryMovementsRepository = {
      create: vi.fn((value) => value),
      save: vi.fn(async (value) => value),
    };
    const typeMovementsRepository = {
      findOne: vi.fn().mockResolvedValue({ id: 6, name: 'ENTRADA', isActive: true }),
    };
    repository.manager.transaction.mockImplementation((callback) =>
      callback({
        getRepository: (entity: typeof Batch | typeof Product | typeof InventoryMovement | typeof MovementType) => {
          if (entity === Batch) return batchRepository;
          if (entity === Product) return productRepository;
          if (entity === InventoryMovement) return inventoryMovementsRepository;
          if (entity === MovementType) return typeMovementsRepository;
          return providerRepository;
        },
      }),
    );

    await service.create(createBatchDto, 7);

    expect(productRepository.save).toHaveBeenCalledWith({
      id: 4,
      priceAfter: 1.5,
      priceUnit: 2,
    });
    expect(productRepository.findOne).toHaveBeenCalledWith({
      where: { id: 4 },
      relations: { unitsMeasurement: true },
      select: {
        id: true,
        code: true,
        abbreviationUnitSiesa: true,
        quantityInGrams: true,
        priceUnit: true,
        unitsMeasurement: { id: true, abbreviation: true },
      },
    });
  });

  it('does not create a batch if the ENTRADA movement type is missing', async () => {
    const batchRepository = {
      create: vi.fn((value) => value),
      save: vi.fn(async (value) => ({ id: 1, ...value })),
    };
    const inventoryMovementsRepository = {
      create: vi.fn((value) => value),
      save: vi.fn(),
    };
    const typeMovementsRepository = { findOne: vi.fn().mockResolvedValue(null) };
    const providerRepository = {
      findOne: vi.fn().mockResolvedValue({ id: 5, nit: '900123456' }),
    };
    repository.manager.transaction.mockImplementation((callback) =>
      callback({
        getRepository: (entity: typeof Batch | typeof InventoryMovement | typeof MovementType) => {
          if (entity === Batch) return batchRepository;
          if (entity === InventoryMovement) return inventoryMovementsRepository;
          if (entity === MovementType) return typeMovementsRepository;
          return providerRepository;
        },
      }),
    );

    await expect(
      service.create({
        code: 'L-000003',
        providerId: 5,
        products: [
          {
            expirationDate: new Date('2026-02-01'),
            quantityInitial: 12,
            productId: 4,
            conservationMethod: ConservationMethod.REFRIGERACION,
            qualityStatus: QualityStatus.ACEPTADO,
            observation: 'Test batch',
            imageUrl: 'batch.png',
          },
        ],
      }),
    ).rejects.toThrow('ENTRADA');
    expect(inventoryMovementsRepository.save).not.toHaveBeenCalled();
  });

  it('requires a positive initial batch quantity', async () => {
    await expect(
      service.create({
        code: 'L-000004',
        providerId: 5,
        products: [
          {
            expirationDate: new Date('2026-02-01'),
            quantityInitial: 0,
            productId: 4,
            conservationMethod: ConservationMethod.REFRIGERACION,
            qualityStatus: QualityStatus.ACEPTADO,
            observation: 'Test batch',
            imageUrl: 'batch.png',
          },
        ],
      }),
    ).rejects.toThrow('mayor que cero');
    expect(repository.manager.transaction).not.toHaveBeenCalled();
  });

  it('finds a batch by id and throws when it does not exist', async () => {
    const batch = { id: 1, code: 'BATCH-1' };
    repository.findOne.mockResolvedValueOnce(batch).mockResolvedValueOnce(null);

    await expect(service.findOne(1)).resolves.toBe(batch);
    await expect(service.findOne(2)).rejects.toThrow(NotFoundException);
    expect(repository.findOne).toHaveBeenNthCalledWith(1, {
      where: { id: 1 },
      relations: { product: true, provider: true },
    });
  });

  it('updates a batch', async () => {
    const batch = { id: 1, code: 'BATCH-1' } as Batch;
    const updatedBatch = { id: 1, code: 'BATCH-2' };
    repository.findOne.mockResolvedValueOnce(batch).mockResolvedValueOnce(updatedBatch);
    repository.merge.mockReturnValue(updatedBatch);
    repository.save.mockResolvedValue(updatedBatch);

    await expect(service.update(1, { code: 'BATCH-2' })).resolves.toBe(updatedBatch);
    expect(repository.merge).toHaveBeenCalledWith(batch, { code: 'BATCH-2' });
    expect(repository.save).toHaveBeenCalledWith(updatedBatch);
  });

  it('removes an existing batch', async () => {
    const batch = { id: 1, code: 'BATCH-1' } as Batch;
    repository.findOne.mockResolvedValue(batch);

    await expect(service.remove(1)).resolves.toEqual({
      success: true,
      message: 'Lote eliminado correctamente',
    });
    expect(repository.remove).toHaveBeenCalledWith(batch);
  });
});
