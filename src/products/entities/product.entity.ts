import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Category } from './category.entity.js';
import { MeasurementUnit } from './units.measurement.entity.js';
import { RecipeDetail } from '../../recipe/entities/details.recipe.entity.js';
import { Recipe } from '../../recipe/entities/recipe.entity.js';
import { OrderDetail } from '../../order/entities/details.order.entity.js';
import { ProductionOrder } from '../../order.production/entities/order.production.entity.js';
import { Batch } from '../../batchs/entities/batch.entity.js';
import { FinishedBatch } from '../../finished.batch/entities/finished.batch.entity.js';
import { InventoryMovement } from '../../inventory.movement/entities/inventory.movement.entity.js';

@Entity({ name: 'products' })
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 30, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 10, nullable: true, name: 'abbreviation_unit_siesa' })
  abbreviationUnitSiesa: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'price_unit' })
  priceUnit: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'price_after' })
  priceAfter: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'stock_min' })
  stockMin: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'average_price',  })
  averagePrice: number | string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'quantity_in_grams' })
  quantityInGrams: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP', name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Category, (category) => category.products, { nullable: false })
  @JoinColumn({ name: 'category_id' })
  category: Relation<Category>;

  @ManyToOne(() => MeasurementUnit, (unitsMeasurement) => unitsMeasurement.products, { nullable: false })
  @JoinColumn({ name: 'units_measurement_id' })
  unitsMeasurement: Relation<MeasurementUnit>;

  @OneToMany(() => RecipeDetail, (detail) => detail.product)
  detailsRecipe: Relation<RecipeDetail>[];

  @OneToOne(() => Recipe, (recipe) => recipe.product, { nullable: true })
  recipe: Relation<Recipe>;

  @OneToMany(() => OrderDetail, (orderDetail) => orderDetail.product)
  detailsOrder: Relation<OrderDetail>[];

  @OneToMany(() => ProductionOrder, (orderProduction) => orderProduction.product)
  ordersProduction: Relation<ProductionOrder>[];

  @OneToMany(() => Batch, (batch) => batch.product)
  batchs: Relation<Batch>[];

  @OneToMany(() => FinishedBatch, (finishedBatch) => finishedBatch.product)
  finishedBatches: Relation<FinishedBatch>[];

  @OneToMany(() => InventoryMovement, (inventoryMovement) => inventoryMovement.product)
  inventoryMovements: Relation<InventoryMovement>[];
}
