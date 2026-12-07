import { BadRequestException, ConflictException, HttpException, Injectable, InternalServerErrorException, Logger, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { CreateBatchDto } from '../dto/create-batch.dto.js';
import { UpdateBatchDto } from '../dto/update-batch.dto.js';
import { Batch } from '../entities/batch.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { Provider } from '../../providers/entities/provider.entity.js';
import { InventoryMovement } from '../../inventory.movement/entities/inventory.movement.entity.js';
import { MovementType } from '../../inventory.movement/entities/type.movement.entity.js';
import { CompraAppDto, SiesaPurchaseMapper } from '../../siesa/mappers/siesa-purchase.mapper.js';
import { SiesaService } from '../../siesa/services/siesa.service.js';

@Injectable()
export class BatchsService {
  private readonly logger = new Logger(BatchsService.name);

  constructor(
    private readonly siesaService: SiesaService,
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

  async create(createBatchDto: CreateBatchDto, userId: number): Promise<Batch[]> {
    return this.createInternal(createBatchDto, userId, true);
  }

  async createWithoutSiesa(createBatchDto: CreateBatchDto, userId: number): Promise<Batch[]> {
    return this.createInternal(createBatchDto, userId, false);
  }

  private async createInternal(createBatchDto: CreateBatchDto, userId: number, sendToSiesa: boolean): Promise<Batch[]> {
    if (!createBatchDto.products?.length) {
      throw new BadRequestException('Envía al menos un producto en el arreglo products');
    }

    const products = createBatchDto.products;
    const entryDate = createBatchDto.entryDate ?? new Date();

    for (const product of products) {
      this.validateInitialQuantities(product.quantityInitial, product.quantityAvailable);
    }

    try {
      return await this.batchsRepository.manager.transaction(async (manager) => {

        const generatedCode = await this.generateNextBatchCode(manager);
        const batchCode = createBatchDto.code?.trim() || generatedCode;

        const batchRepository = manager.getRepository(Batch);
        const inventoryMovementsRepository = manager.getRepository(InventoryMovement);
        const typeMovementsRepository = manager.getRepository(MovementType);
        const productRepository = manager.getRepository(Product);
        const providerRepository = manager.getRepository(Provider);

        const provider = await providerRepository.findOne({
          where: { id: createBatchDto.providerId },
          select: { id: true, nit: true },
        });
        if (!provider) {
          throw new NotFoundException(`Proveedor con ID ${createBatchDto.providerId} no encontrado`);
        }

        const entryType = await typeMovementsRepository.findOne({
          where: { name: 'ENTRADA', isActive: true },
        });
        if (!entryType) {
          throw new UnprocessableEntityException('No está configurado un tipo de movimiento activo llamado ENTRADA');
        }

        const savedBatches: Batch[] = [];
        const siesaItems: CompraAppDto['items'] = [];

        for (const item of products) {
          const product = await productRepository.findOne({
            where: { id: item.productId },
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
          if (!product) {
            throw new NotFoundException(`Product with ID ${item.productId} not found`);
          }
          if (sendToSiesa && !product.code) {
            throw new UnprocessableEntityException(`El producto ${item.productId} no tiene código para enviarlo a Siesa`);
          }

          const quantityInGrams = item.quantityInitial * product.quantityInGrams;
          const priceUnit = item.priceUnitInGrOrMlWithTax ?? 0;
          const averageTemperature = this.calculateAverageTemperature([item.temperature1, item.temperature2, item.temperature3]);

          if (item.priceUnitInGrOrMlWithTax !== undefined && item.priceUnitInGrOrMlWithTax !== null) {
            const previousPrice = Number(product.priceUnit ?? 0);
            const averagePrice = previousPrice > 0 ? (previousPrice + priceUnit) / 2 : priceUnit;

            await productRepository.save({
              id: product.id,
              priceAfter: previousPrice,
              priceUnit,
              averagePrice,
            });
          }
          const invoiceCode = item.invoiceCode.trim();

          const batch = batchRepository.create({
            code: batchCode,
            invoiceCode: invoiceCode,
            quantityInitial: quantityInGrams,
            quantityAvailable: quantityInGrams,
            entryDate,
            expirationDate: item.expirationDate,
            conservationMethod: item.conservationMethod,
            temperature1: item.temperature1,
            temperature2: item.temperature2,
            temperature3: item.temperature3,
            averageTemperature,
            organolepticCharacteristics: item.organolepticCharacteristics,
            qualityCertificate: item.qualityCertificate,
            packagingCharacteristics: item.packagingCharacteristics,
            transportCharacteristics: item.transportCharacteristics,
            qualityStatus: item.qualityStatus,
            priceUnit,
            observation: item.observation,
            imageUrl: item.imageUrl,
            user: { id: userId },
            provider: { id: createBatchDto.providerId },
            product: { id: item.productId },
          });
          const savedBatch = await batchRepository.save(batch);
          savedBatches.push(savedBatch);

          if (sendToSiesa) {
            const productUnit = product.abbreviationUnitSiesa?.toLowerCase().trim();
            let unidadMedidaSiesa = 'UND ';
            let cantidadSiesa = quantityInGrams;
            if (productUnit === 'kg') {
              unidadMedidaSiesa = 'KG  ';
              cantidadSiesa = quantityInGrams / 1000;
            } else if (productUnit === 'ml') {
              unidadMedidaSiesa = 'ML  ';
            } else {
              cantidadSiesa = quantityInGrams / 1000;
            }

            siesaItems.push({
              referencia: product.code,
              unidad: unidadMedidaSiesa,
              cantidad: cantidadSiesa,
              valorBruto: item.priceTotal ?? 0,
            });
          }

          await inventoryMovementsRepository.save(
            inventoryMovementsRepository.create({
              quantity: quantityInGrams,
              balancePrevius: 0,
              balanceCurrent: quantityInGrams,
              date: entryDate,
              observation: `Entrada inicial del lote ${batchCode}`,
              batch: { id: savedBatch.id },
              typeMovement: { id: entryType.id },
            }),
          );
        }

        if (sendToSiesa) {
          await this.importarCompraASiesa(entryDate, provider.nit, batchCode, siesaItems);
        }

        return savedBatches;
      });
    } catch (error) {
      console.error('Error detallado al crear el lote:', error);
      if (error instanceof HttpException) {
        throw error;
      }

      const mensajeReal = error instanceof Error ? error.message : 'Error desconocido al crear el lote';
      throw new InternalServerErrorException(`Error al crear el lote: ${mensajeReal}`);
    }
  }

  private async importarCompraASiesa(fecha: Date, nitProveedor: string, lote: string, items: CompraAppDto['items']) {
    const datosCompra: CompraAppDto = { fecha, nitProveedor, lote, items };
    const payloadSiesa = SiesaPurchaseMapper.toSiesaPayload(datosCompra);

    console.log(payloadSiesa);
    return this.siesaService.ejecutarImportacionEstandar({
      idDocumento: '142947',
      nombreDocumento: 'API_v1_Compras_Comercial_EntradaDirecta',
      datos: payloadSiesa,
    });
  }

  private async generateNextBatchCode(manager: EntityManager): Promise<string> {
    await manager.query(`CREATE SEQUENCE IF NOT EXISTS batch_code_seq START 1`);

    const [{ nextval }] = await manager.query<{ nextval: string }[]>(
      `SELECT nextval('batch_code_seq')`,
    );

    const nextNumber = Number(nextval);
    return `L-${String(nextNumber).padStart(4, '0')}`;
  }
  async update(id: number, updateBatchDto: UpdateBatchDto) {
    /*try {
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
    }*/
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
