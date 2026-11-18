import { BadRequestException, ConflictException, HttpException, Injectable, InternalServerErrorException, Logger, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBatchDto } from '../dto/create-batch.dto.js';
import { UpdateBatchDto } from '../dto/update-batch.dto.js';
import { Batch } from '../entities/batch.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { Provider } from '../../providers/entities/provider.entity.js';
import { InventoryMovement } from '../../inventory.movement/entities/inventory.movement.entity.js';
import { TypeMovement } from '../../inventory.movement/entities/type.movement.entity.js';

@Injectable()
export class BatchsService {
  private readonly logger = new Logger(BatchsService.name);

  constructor(
    @InjectRepository(Batch)
    private readonly batchsRepository: Repository<Batch>,
  ) {}

  findAll() {
    return this.batchsRepository.find({
      relations: {
        product: {
          unitsMeasurement: true,
          category: true,
        },
        provider: true,
      },
    });
  }

  async getStockSummary() {
    const rows = await this.batchsRepository.createQueryBuilder('batch').innerJoin('batch.product', 'product').innerJoin('product.unitsMeasurement', 'unit').select('product.id', 'productoId').addSelect('product.name', 'producto').addSelect('unit.abbreviation', 'unidad').addSelect('SUM(batch.quantityAvailable)', 'cantidadDisponible').where('batch.quantityAvailable > 0').groupBy('product.id').addGroupBy('product.name').addGroupBy('unit.abbreviation').orderBy('product.name', 'ASC').getRawMany<{
      productoId: number | string;
      producto: string;
      unidad: string;
      cantidadDisponible: string;
    }>();

    return {
      stock: rows.map((row) => ({
        productId: Number(row.productoId),
        product: row.producto,
        unitMeasurement: row.unidad,
        // Convertir explícitamente el SUM() a número flotante/decimal
        quantityStock: Number(row.cantidadDisponible) || 0,
      })),
    };
  }

  async getStockByProduct(productId: number) {
    if (!Number.isInteger(productId) || productId <= 0) {
      throw new BadRequestException('El ID del producto debe ser un entero positivo');
    }

    const batches = await this.batchsRepository.find({
      where: { product: { id: productId } },
      relations: { product: { unitsMeasurement: true }, provider: true },
      order: { expirationDate: 'ASC', entryDate: 'ASC' },
    });

    const product = batches[0]?.product;
    return {
      productId: productId,
      product: product?.name ?? null,
      unit: product?.unitsMeasurement.abbreviation ?? null,
      batches: batches.map((batch) => ({
        id: batch.id,
        code: batch.code,
        provider: batch.provider.name,
        fechaIngreso: batch.entryDate,
        fechaVencimiento: batch.expirationDate,
        quantityInitial: batch.quantityInitial,
        cantidadDisponible: batch.quantityAvailable,
      })),
    };
  }

  async findOne(id: number) {
    const batch = await this.batchsRepository.findOne({
      where: { id },
      relations: {
        product: true,
        provider: true,
      },
    });
    if (!batch) {
      throw new NotFoundException(`Batch with ID ${id} not found`);
    }
    return batch;
  }

  async getBatchByCode(code: string) {
    const batch = await this.batchsRepository.find({
      where: { code },
      relations: {
        product: true,
        provider: true,
      },
    });

    if (!batch) {
      throw new NotFoundException(`Batch with code ${code} not found`);
    }

    return batch;
  }

  async create(createBatchDto: CreateBatchDto, userId: number): Promise<Batch> {
    const { providerId, productId, quantityInitial, quantityAvailable, priceUnitInGrOrMl, priceUnitInKgOrL: _priceUnitInKgOrL, ...fields } = createBatchDto;

    // 1. Validar cantidades
    this.validateInitialQuantities(quantityInitial, quantityAvailable);

    try {
      return await this.batchsRepository.manager.transaction(async (manager) => {
        const repository = manager.getRepository(Batch);
        const inventoryMovementsRepository = manager.getRepository(InventoryMovement);
        const typeMovementsRepository = manager.getRepository(TypeMovement);
        const productRepository = manager.getRepository(Product);

        // 2. Buscar producto
        const product = await productRepository.findOne({
          where: { id: productId },
          select: {
            id: true,
            quantityInGrams: true,
            priceUnit: true,
          },
        });

        if (!product) {
          throw new NotFoundException(`Product with ID ${productId} not found`);
        }

        // 3. Calcular cantidades en gramos
        const quantityInGrams = quantityInitial * product.quantityInGrams;
        const priceUnit = priceUnitInGrOrMl ?? 0;

        // 4. Calcular promedio de temperaturas
        const averageTemperature = this.calculateAverageTemperature([fields.temperature1, fields.temperature2, fields.temperature3]);

        // 5. Guardar el precio actual como anterior antes de aplicar el nuevo
        if (priceUnitInGrOrMl !== undefined) {
          await productRepository.save({
            id: product.id,
            priceAfter: product.priceUnit,
            priceUnit: priceUnitInGrOrMl,
          });
        }

        // 6. Crear lote
        const batch = repository.create({
          ...fields,
          averageTemperature,
          user: { id: userId },
          quantityInitial: quantityInGrams,
          quantityAvailable: quantityInGrams,
          priceUnit: priceUnit,
          entryDate: fields.entryDate ?? new Date(),
          provider: { id: providerId },
          product: { id: productId },
        });

        const savedBatch = await repository.save(batch);

        // 7. Buscar tipo de movimiento
        const entryType = await typeMovementsRepository.findOne({
          where: {
            name: 'ENTRADA',
            isActive: true,
          },
        });

        if (!entryType) {
          throw new UnprocessableEntityException('No está configurado un tipo de movimiento activo llamado ENTRADA');
        }

        // 8. Crear movimiento inicial
        const inventoryMovement = inventoryMovementsRepository.create({
          quantity: quantityInGrams,
          balancePrevius: 0,
          balanceCurrent: quantityInGrams,
          date: savedBatch.entryDate,
          observation: `Entrada inicial del lote ${savedBatch.code}`,
          batch: { id: savedBatch.id },
          typeMovement: { id: entryType.id },
        });

        await inventoryMovementsRepository.save(inventoryMovement);

        // 9. Retornar lote
        return savedBatch;
      });
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException('Error al crear el lote');
    }
  }

  async update(id: number, updateBatchDto: UpdateBatchDto) {
    try {
      const batch = await this.findOne(id);
      const { productId, providerId, quantityAvailable, ...detailData } = updateBatchDto;

      const updatedBatch = this.batchsRepository.merge(batch, detailData);

      if (productId !== undefined) {
        updatedBatch.product = { id: Number(productId) } as Product;
      }

      if (providerId !== undefined) {
        updatedBatch.provider = { id: Number(providerId) } as Provider;
      }

      await this.batchsRepository.save(updatedBatch);

      return await this.findOne(id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      if (error instanceof Error) {
        throw new UnprocessableEntityException(error.message);
      }
      throw new UnprocessableEntityException('Error al actualizar el lote');
    }
  }

  async remove(id: number) {
    const batch = await this.findOne(id);

    try {
      await this.batchsRepository.remove(batch);

      return {
        success: true,
        message: 'Lote eliminado correctamente',
      };
    } catch (error) {
      // 1. Le decimos a TypeScript la estructura que esperamos del error de la BD
      const dbError = error as { code?: string; message: string; stack?: string };

      // 2. Ahora sí podemos leer dbError.code sin que TS se queje
      if (dbError.code === '23503') {
        throw new ConflictException('No se puede eliminar el lote porque tiene registros asociados');
      }

      this.logger.error(`Error al eliminar el lote ${id}: ${dbError.message}`, dbError.stack);
      throw new InternalServerErrorException('Ocurrió un error inesperado al eliminar el lote');
    }
  }

  // Validar cantidades iniciales
  private validateInitialQuantities(quantityInitial: number | null | undefined, quantityAvailable: number | null | undefined): void {
    if (quantityInitial === null || quantityInitial === undefined || !Number.isFinite(quantityInitial) || quantityInitial <= 0) {
      throw new BadRequestException('La cantidad inicial del lote debe ser mayor que cero');
    }

    if (quantityAvailable !== null && quantityAvailable !== undefined && quantityAvailable !== quantityInitial) {
      throw new BadRequestException('La cantidad disponible inicial debe coincidir con la cantidad inicial del lote');
    }
  }

  // Calcular promedio de temperaturas
  private calculateAverageTemperature(temperatures: (number | null | undefined)[]): number | null {
    const values = temperatures.filter((value): value is number => value !== null && value !== undefined && Number.isFinite(value));

    if (values.length === 0) {
      return null;
    }

    const average = values.reduce((total, value) => total + value, 0) / values.length;

    return Number(average.toFixed(2));
  }
}
