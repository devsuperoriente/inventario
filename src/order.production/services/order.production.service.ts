import { BadRequestException, ConflictException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { CreateProductionOrderDto } from '../dto/create-order.production.dto.js';
import { UpdateProductionOrderDto } from '../dto/update-order.production.dto.js';
import { ProductionOrder } from '../entities/order.production.entity.js';
import { Recipe } from '../../recipe/entities/recipe.entity.js';
import { parsePositiveModelDecimal, parseNonNegativeModelDecimal, multiplyDecimals, multiplyAndDivideDecimals, addDecimalStrings, decimalToScaledInteger, roundDecimalToScale, scaledIntegerToDecimal } from '../utils/decimal-quantity.js';
import { Batch } from '../../batchs/entities/batch.entity.js';
import { RawMaterialConsumption } from '../../raw.material.consumption/entities/raw.material.consumption.entity.js';
import { InventoryMovement } from '../../inventory.movement/entities/inventory.movement.entity.js';
import { MovementType } from '../../inventory.movement/entities/type.movement.entity.js';
import { State } from '../entities/state.entity.js';
import { FinishedBatchService } from '../../finished.batch/services/finished.batch.service.js';
import { FinalizeProductionOrderDto } from '../dto/finalize-production-order.dto.js';

export interface RequiredMaterial {
  id: number;
  nombre: string;
  unidadMedida: {
    id: number;
    nombre: string;
    abreviatura: string;
  };
  cantidadRequerida: string;
}

type CalculatedMaterial = RequiredMaterial & {
  averagePrice: number | string | null;
};

type PlannedConsumption = {
  material: CalculatedMaterial;
  batch: Batch;
  quantity: bigint;
  previousBalance: bigint;
  averagePrice: ReturnType<typeof parseNonNegativeModelDecimal>;
};

type MaterialConsumptionResult = {
  productoId: number;
  producto: string;
  unidad: string;
  cantidadRequerida: string;
  lotes: {
    loteId: number;
    codigoLote: string;
    cantidadConsumida: string;
    saldoAnterior: string;
    saldoActual: string;
  }[];
};

@Injectable()
export class ProductionOrderService {
  constructor(
    @InjectRepository(ProductionOrder)
    private readonly productionOrderRepository: Repository<ProductionOrder>,
    @InjectRepository(Recipe)
    private readonly recipesRepository: Repository<Recipe>,
    private readonly finishedBatchService: FinishedBatchService,
  ) {}

  findAll() {
    return this.productionOrderRepository.find({
      relations: {
        state: true,
        product: true,
        user: true,
      },
    });
  }

  async findOne(id: number) {
    const orderProduction = await this.productionOrderRepository.findOne({
      where: { id },
      relations: { state: true, product: { category: true } },
    });
    if (!orderProduction) {
      throw new NotFoundException(`Production order with ID ${id} not found`);
    }
    return orderProduction;
  }

  async findRequiredMaterials(id: number) {
    const orderProduction = await this.findOne(id);
    const { recipe, materials } = await this.calculateRequiredMaterials(orderProduction, this.recipesRepository);

    return {
      orden: orderProduction,
      receta: {
        id: recipe.id,
        code: recipe.code,
        name: recipe.name,
        baseYield: recipe.baseYield,
      },
      insumos: materials.map(({ id: materialId, nombre, unidadMedida, cantidadRequerida }) => ({
        id: materialId,
        nombre,
        unidadMedida,
        cantidadRequerida,
      })),
    };
  }

  async consumeRequiredMaterials(id: number) {
    return this.productionOrderRepository.manager.transaction((manager) => this.consumeMaterialsInTransaction(id, manager));
  }

  private async consumeMaterialsInTransaction(id: number, manager: EntityManager) {
    const orderProduction = await this.getOrderForMaterialConsumption(id, manager);
    await this.ensureOrderHasNoConsumption(id, manager);

    const { recipe, materials } = await this.calculateRequiredMaterials(orderProduction, manager.getRepository(Recipe));
    const exitType = await this.getExitMovementType(manager);
    const plannedConsumptions = await this.planMaterialConsumptions(materials, manager.getRepository(Batch));
    const consumptionResults = await this.persistMaterialConsumptions(id, orderProduction, exitType, plannedConsumptions, manager);

    orderProduction.state.id = 3;
    await manager.getRepository(ProductionOrder).save(orderProduction);
    return {
      orden: { id, numberOrder: orderProduction.numberOrder },
      receta: { id: recipe.id, code: recipe.code, name: recipe.name },
      consumos: consumptionResults,
    };
  }

  private async getOrderForMaterialConsumption(id: number, manager: EntityManager): Promise<ProductionOrder> {
    const orderProduction = await manager.getRepository(ProductionOrder).findOne({
      where: { id },
      lock: { mode: 'pessimistic_write' },
      relations: { state: true, product: { category: true } },
    });

    if (!orderProduction) {
      throw new NotFoundException(`Production order with ID ${id} not found`);
    }

    if (orderProduction.state.name !== 'PENDIENTE') {
      throw new UnprocessableEntityException(`Solo se pueden consumir materiales para órdenes PENDIENTE`);
    }

    return orderProduction;
  }

  private async ensureOrderHasNoConsumption(id: number, manager: EntityManager): Promise<void> {
    const existingConsumptions = await manager.getRepository(RawMaterialConsumption).count({
      where: { ordersProduction: { id } },
    });

    if (existingConsumptions > 0) {
      throw new ConflictException(`La orden ${id} ya tiene consumos de materia prima registrados`);
    }
  }

  private async getExitMovementType(manager: EntityManager): Promise<MovementType> {
    const exitType = await manager.getRepository(MovementType).findOne({
      where: { name: 'SALIDA', isActive: true },
    });

    if (!exitType) {
      throw new UnprocessableEntityException('No está configurado un tipo de movimiento activo llamado SALIDA');
    }

    return exitType;
  }

  private aggregateRequiredMaterials(materials: CalculatedMaterial[]): CalculatedMaterial[] {
    const totals = new Map<number, CalculatedMaterial>();
    for (const material of materials) {
      const current = totals.get(material.id);
      totals.set(material.id, current ? { ...current, cantidadRequerida: addDecimalStrings(current.cantidadRequerida, material.cantidadRequerida) } : material);
    }
    return [...totals.values()].sort((left, right) => left.id - right.id);
  }

  private async planMaterialConsumptions(materials: CalculatedMaterial[], batchRepository: Repository<Batch>): Promise<PlannedConsumption[]> {
    const plannedConsumptions: PlannedConsumption[] = [];

    for (const material of this.aggregateRequiredMaterials(materials)) {
      const averagePrice = this.parseAveragePrice(material);
      const requiredQuantityText = roundDecimalToScale(material.cantidadRequerida, 2);
      const requiredQuantity = parsePositiveModelDecimal(requiredQuantityText, `La cantidad requerida de ${material.nombre}`);
      const requiredCents = decimalToScaledInteger(requiredQuantity, 2);
      const batches = await batchRepository.createQueryBuilder('batch').where('batch.product_id = :productId', { productId: material.id }).andWhere('batch.quantityAvailable > 0').andWhere('batch.expirationDate >= CURRENT_DATE').orderBy('batch.expirationDate', 'ASC').addOrderBy('batch.entryDate', 'ASC').addOrderBy('batch.id', 'ASC').setLock('pessimistic_write').getMany();

      let availableCents = 0n;
      const eligibleBatches = batches.map((batch) => {
        const available = parsePositiveModelDecimal(batch.quantityAvailable, `El saldo del lote ${batch.code}`);
        const balance = decimalToScaledInteger(available, 2);
        availableCents += balance;
        return { batch, balance };
      });

      if (availableCents < requiredCents) {
        throw new UnprocessableEntityException(`Inventario insuficiente de ${material.nombre}: se requieren ${requiredQuantityText} ${material.unidadMedida.abreviatura} y hay ${scaledIntegerToDecimal(availableCents, 2)} disponibles en lotes vigentes`);
      }

      let remainingCents = requiredCents;
      for (const { batch, balance } of eligibleBatches) {
        if (remainingCents === 0n) break;
        const quantity = balance < remainingCents ? balance : remainingCents;
        plannedConsumptions.push({ material, batch, quantity, previousBalance: balance, averagePrice });
        remainingCents -= quantity;
      }
    }

    return plannedConsumptions;
  }

  private async persistMaterialConsumptions(id: number, orderProduction: ProductionOrder, exitType: MovementType, plannedConsumptions: PlannedConsumption[], manager: EntityManager): Promise<MaterialConsumptionResult[]> {
    const batchRepository = manager.getRepository(Batch);
    const consumptionsRepository = manager.getRepository(RawMaterialConsumption);
    const inventoryMovementsRepository = manager.getRepository(InventoryMovement);
    const consumptionDate = new Date();
    const results = new Map<number, MaterialConsumptionResult>();
    const batchesToUpdate: Batch[] = [];
    const consumptionsToInsert: RawMaterialConsumption[] = [];
    const movementsToInsert: InventoryMovement[] = [];

    for (const { batch, material, quantity, previousBalance, averagePrice } of plannedConsumptions) {
      const quantityText = scaledIntegerToDecimal(quantity, 2);
      const currentBalance = previousBalance - quantity;
      const currentBalanceText = scaledIntegerToDecimal(currentBalance, 2);
      const previousBalanceText = scaledIntegerToDecimal(previousBalance, 2);
      const orderNumber = orderProduction.numberOrder ?? id;
      const priceTotalInGrOrMl = roundDecimalToScale(multiplyDecimals(parsePositiveModelDecimal(quantityText, `La cantidad consumida de ${material.nombre}`), averagePrice), 2);
      try {
        parseNonNegativeModelDecimal(priceTotalInGrOrMl, `El costo del consumo de ${material.nombre}`);
      } catch (error) {
        if (error instanceof BadRequestException) {
          throw new UnprocessableEntityException(`El costo del consumo de ${material.nombre} excede la precisión permitida`);
        }
        throw error;
      }

      batch.quantityAvailable = currentBalanceText;
      batchesToUpdate.push(batch);

      consumptionsToInsert.push(
        consumptionsRepository.create({
          quantity: quantityText,
          priceTotalInGrOrMl,
          date: consumptionDate,
          observation: `Consumo de ${material.nombre} para la orden ${orderNumber}`,
          batch: { id: batch.id },
          ordersProduction: { id },
        }),
      );

      movementsToInsert.push(
        inventoryMovementsRepository.create({
          quantity: quantityText,
          balancePrevius: previousBalanceText,
          balanceCurrent: currentBalanceText,
          date: consumptionDate,
          observation: `Salida de ${material.nombre} para la orden ${orderNumber}`,
          batch: { id: batch.id },
          ordersProduction: { id },
          typeMovement: { id: exitType.id },
        }),
      );

      const materialConsumption = results.get(material.id) ?? {
        productoId: material.id,
        producto: material.nombre,
        unidad: material.unidadMedida.abreviatura,
        cantidadRequerida: roundDecimalToScale(material.cantidadRequerida, 2),
        lotes: [],
      };
      materialConsumption.lotes.push({
        loteId: batch.id,
        codigoLote: batch.code ?? String(batch.id),
        cantidadConsumida: quantityText,
        saldoAnterior: previousBalanceText,
        saldoActual: currentBalanceText,
      });
      results.set(material.id, materialConsumption);
    }

    if (batchesToUpdate.length > 0) await batchRepository.save(batchesToUpdate);
    if (consumptionsToInsert.length > 0) await consumptionsRepository.save(consumptionsToInsert);
    if (movementsToInsert.length > 0) await inventoryMovementsRepository.save(movementsToInsert);

    return [...results.values()];
  }

  private parseAveragePrice(material: CalculatedMaterial): ReturnType<typeof parseNonNegativeModelDecimal> {
    try {
      return parseNonNegativeModelDecimal(material.averagePrice, `El precio promedio de ${material.nombre}`);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw new UnprocessableEntityException(`El producto ${material.nombre} no tiene un precio promedio válido para registrar el consumo`);
      }
      throw error;
    }
  }

  private async calculateRequiredMaterials(orderProduction: ProductionOrder, recipesRepository: Repository<Recipe>): Promise<{ recipe: Recipe; materials: CalculatedMaterial[] }> {
    if (!orderProduction.product) {
      throw new UnprocessableEntityException(`La orden ${orderProduction.id} no tiene un producto final válido`);
    }
    if (orderProduction.product.category.id !== 3) {
      throw new UnprocessableEntityException(`El producto ${orderProduction.product.id} de la orden ${orderProduction.id} no pertenece a la categoría 2`);
    }
    const scheduledQuantity = parsePositiveModelDecimal(orderProduction.quantitySheduled, 'La cantidad programada de la orden');

    const applicableRecipes = await recipesRepository.find({
      where: { isActive: true, product: { id: orderProduction.product.id } },
      relations: {
        product: true,
        detailsRecipe: { product: { unitsMeasurement: true } },
      },
    });
    if (applicableRecipes.length === 0) {
      throw new NotFoundException(`El producto ${orderProduction.product.id} no tiene una receta activa`);
    }
    if (applicableRecipes.length > 1) {
      throw new ConflictException(`El producto ${orderProduction.product.id} tiene más de una receta activa; revise la asignación de recetas`);
    }
    const [recipe] = applicableRecipes;

    let baseYield: ReturnType<typeof parsePositiveModelDecimal>;
    try {
      baseYield = parsePositiveModelDecimal(recipe.baseYield, `The base yield for recipe ${recipe.id}`);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw new UnprocessableEntityException(error.message);
      }
      throw error;
    }

    if (!recipe.detailsRecipe?.length) {
      throw new UnprocessableEntityException(`La receta ${recipe.id} no tiene detalles de insumos`);
    }

    const materials = recipe.detailsRecipe.map((detail) => {
      if (!detail.product?.unitsMeasurement) {
        throw new UnprocessableEntityException(`El detalle ${detail.id} de la receta ${recipe.id} no tiene un insumo o unidad de medida válida`);
      }
      let amount: ReturnType<typeof parsePositiveModelDecimal>;
      try {
        amount = parsePositiveModelDecimal(detail.amount, `La cantidad del detalle ${detail.id} de la receta ${recipe.id}`);
      } catch (error) {
        if (error instanceof BadRequestException) {
          throw new UnprocessableEntityException(error.message);
        }
        throw error;
      }
      return {
        id: detail.product.id,
        nombre: detail.product.name,
        unidadMedida: {
          id: detail.product.unitsMeasurement.id,
          nombre: detail.product.unitsMeasurement.name,
          abreviatura: detail.product.unitsMeasurement.abbreviation,
        },
        cantidadRequerida: multiplyAndDivideDecimals(amount, scheduledQuantity, baseYield),
        averagePrice: detail.product.averagePrice,
      };
    });

    return { recipe, materials };
  }

  async create(createOrderProductionDto: CreateProductionOrderDto, userId: number) {
    try {
      const { stateId, productId, ...fields } = createOrderProductionDto;

      return await this.productionOrderRepository.manager.transaction(async (manager) => {
        const repository = manager.getRepository(ProductionOrder);

        const order = repository.create({
          ...fields,
          numberOrder: 'TEMP',
          user: { id: userId },
          state: { id: Number(stateId) },
          product: { id: Number(productId) },
        });

        const savedOrder = await repository.save(order);

        savedOrder.numberOrder = `OP-${String(savedOrder.id).padStart(6, '0')}`;

        return await repository.save(savedOrder);
      });
    } catch (error) {
      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }

      throw new BadRequestException('Error al crear la orden de producción');
    }
  }

  async update(id: number, updateOrderProductionDto: UpdateProductionOrderDto) {
    const orderProduction = await this.findOne(id);
    const { stateId, productId, ...orderProductionFields } = updateOrderProductionDto;
    try {
      const updatedOrderProduction = this.productionOrderRepository.merge(orderProduction, {
        ...orderProductionFields,
        ...(stateId !== undefined ? { state: { id: stateId } } : {}),
        ...(productId !== undefined ? { product: { id: productId } } : {}),
      });
      await this.productionOrderRepository.save(updatedOrderProduction);
      return await this.findOne(id);
    } catch (error) {
      if (error instanceof Error) {
        throw new UnprocessableEntityException(error.message);
      }
      throw new UnprocessableEntityException('Error al actualizar la orden de producción');
    }
  }

  async updateWhithProductFinished(id: number, finalizeProductionOrderDto: FinalizeProductionOrderDto) {
    return this.productionOrderRepository.manager.transaction(async (manager) => {
      const orderRepository = manager.getRepository(ProductionOrder);
      const orderProduction = await orderRepository.findOne({
        where: { id },
        relations: { state: true, product: true },
        lock: { mode: 'pessimistic_write' },
      });
      if (!orderProduction) {
        throw new NotFoundException(`Production order with ID ${id} not found`);
      }

      const finalizedState = await manager.getRepository(State).findOneBy({ name: 'FINALIZADA' });
      if (!finalizedState) {
        throw new UnprocessableEntityException('No está configurado el estado FINALIZADA');
      }

      const entryType = await manager.getRepository(MovementType).findOne({
        where: { name: 'ENTRADA', isActive: true },
      });
      if (!entryType) {
        throw new UnprocessableEntityException('No está configurado un tipo de movimiento activo llamado ENTRADA');
      }

      orderProduction.quantityProduced = finalizeProductionOrderDto.quantityProduced;
      orderProduction.state = finalizedState;
      const updatedOrder = await orderRepository.save(orderProduction);
      const finishedBatch = await this.finishedBatchService.createForProductionOrder(manager, updatedOrder, finalizeProductionOrderDto);
      const inventoryMovementRepository = manager.getRepository(InventoryMovement);
      const inventoryMovement = await inventoryMovementRepository.save(inventoryMovementRepository.create({
        quantity: finishedBatch.quantityProduced,
        balancePrevius: 0,
        balanceCurrent: finishedBatch.quantityProduced,
        date: finishedBatch.productionDate,
        observation: `Entrada por finalización de la orden ${updatedOrder.numberOrder ?? id} - lote ${finishedBatch.codeBatch}`,
        batch: null,
        product: { id: updatedOrder.product.id },
        ordersProduction: { id },
        typeMovement: { id: entryType.id },
      }));

      return { orden: updatedOrder, loteTerminado: finishedBatch, movimientoInventario: inventoryMovement };
    });
  }

  async remove(id: number) {
    const orderProduction = await this.findOne(id);
    try {
      await this.productionOrderRepository.remove(orderProduction);
      return {
        success: true,
        message: 'Orden de producción eliminada correctamente',
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new UnprocessableEntityException(error.message);
      }
      throw new UnprocessableEntityException('Error al eliminar la orden de producción');
    }
  }
}
