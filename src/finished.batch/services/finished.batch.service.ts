import { BadRequestException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateFinishedBatchDto } from '../dto/create-finished.batch.dto.js';
import { UpdateFinishedBatchDto } from '../dto/update-finished.batch.dto.js';
import { FinishedBatch } from '../entities/finished.batch.entity.js';
import { ProductionOrder } from '../../order.production/entities/order.production.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { State } from '../../order.production/entities/state.entity.js';
import type { EntityManager } from 'typeorm';

@Injectable()
export class FinishedBatchService {
  constructor(
    @InjectRepository(FinishedBatch)
    private readonly finishedBatchRepository: Repository<FinishedBatch>,
    @InjectRepository(ProductionOrder)
    private readonly productionOrderRepository: Repository<ProductionOrder>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  findAll() {
    return this.finishedBatchRepository.find({
      relations: { productionOrder: true, product: true },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const finishedBatch = await this.finishedBatchRepository.findOne({
      where: { id },
      relations: { productionOrder: { state: true }, product: true },
    });
    if (!finishedBatch) {
      throw new NotFoundException(`Finished batch with ID ${id} not found`);
    }
    return finishedBatch;
  }

  async create(createFinishedBatchDto: CreateFinishedBatchDto) {
    const { productionOrderId, productId, ...batchData } = createFinishedBatchDto;
    const productionDate = batchData.productionDate ?? new Date();
    return this.finishedBatchRepository.manager.transaction(async (manager) => {
      const productionOrderRepository = manager.getRepository(ProductionOrder);
      const stateRepository = manager.getRepository(State);
      const finishedBatchRepository = manager.getRepository(FinishedBatch);
      const productionOrder = await productionOrderRepository.findOne({
        where: { id: productionOrderId },
        relations: { state: true, product: true },
        lock: { mode: 'pessimistic_write' },
      });
      if (!productionOrder) {
        throw new NotFoundException(`Production order with ID ${productionOrderId} not found`);
      }

      if (productionOrder.product.id !== productId) {
        throw new BadRequestException('El producto debe coincidir con el producto de la orden de producción');
      }

      const finalizedState = await stateRepository.findOneBy({ name: 'FINALIZADA' });
      if (!finalizedState) {
        throw new UnprocessableEntityException('No está configurado el estado FINALIZADA');
      }

      productionOrder.state = finalizedState;
      await productionOrderRepository.save(productionOrder);

      const savedFinishedBatch = await this.createForProductionOrder(manager, productionOrder, {
        ...batchData,
        productionDate,
      });
      const result = await finishedBatchRepository.findOne({
        where: { id: savedFinishedBatch.id },
        relations: { productionOrder: { state: true }, product: true },
      });
      if (!result) {
        throw new NotFoundException(`Finished batch with ID ${savedFinishedBatch.id} not found`);
      }
      return result;
    });
  }

  createForProductionOrder(manager: EntityManager, productionOrder: ProductionOrder, batchData: Omit<CreateFinishedBatchDto, 'productionOrderId' | 'productId'>) {
    const finishedBatchRepository = manager.getRepository(FinishedBatch);
    const productionDate = batchData.productionDate ?? new Date();
    const finishedBatch = finishedBatchRepository.create({
      ...batchData,
      codeBatch: this.getJulianDay(productionDate),
      productionDate,
      productionOrder,
      product: productionOrder.product,
    });
    return finishedBatchRepository.save(finishedBatch);
  }

  async update(id: number, updateFinishedBatchDto: UpdateFinishedBatchDto) {
    const finishedBatch = await this.findOne(id);
    const { productionOrderId, productId, productionDate, ...batchData } = updateFinishedBatchDto;

    if (productionOrderId !== undefined) {
      const productionOrder = await this.productionOrderRepository.findOneBy({ id: productionOrderId });
      if (!productionOrder) {
        throw new NotFoundException(`Production order with ID ${productionOrderId} not found`);
      }
      finishedBatch.productionOrder = productionOrder;
    }

    if (productId !== undefined) {
      const product = await this.productRepository.findOneBy({ id: productId });
      if (!product) {
        throw new NotFoundException(`Product with ID ${productId} not found`);
      }
      finishedBatch.product = product;
    }

    Object.assign(finishedBatch, batchData);
    finishedBatch.productionDate = productionDate ?? finishedBatch.productionDate;
    finishedBatch.codeBatch = this.getJulianDay(finishedBatch.productionDate);
    await this.finishedBatchRepository.save(finishedBatch);
    return this.findOne(id);
  }

  async remove(id: number) {
    const finishedBatch = await this.findOne(id);
    await this.finishedBatchRepository.remove(finishedBatch);
    return { success: true, message: 'Finished batch deleted successfully' };
  }

  private getJulianDay(date: Date): string {
    const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 0);
    const currentDay = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    const dayOfYear = Math.floor((currentDay - startOfYear) / 86_400_000);
    return String(dayOfYear).padStart(3, '0');
  }
}
