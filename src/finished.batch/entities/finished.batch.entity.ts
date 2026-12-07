import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ProductionOrder } from '../../order.production/entities/order.production.entity.js';
import { Product } from '../../products/entities/product.entity.js';

@Entity({ name: 'finished_batches' })
export class FinishedBatch {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 3, name: 'code_batch' })
  codeBatch: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'quantity_produced' })
  quantityProduced: number | string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', name: 'production_date' })
  productionDate: Date;

  @Column({ type: 'timestamp', name: 'expiration_date' })
  expirationDate: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  observation: string | null;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP', name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => ProductionOrder, (productionOrder) => productionOrder.finishedBatches, { nullable: false })
  @JoinColumn({ name: 'production_order_id' })
  productionOrder: Relation<ProductionOrder>;

  @ManyToOne(() => Product, (product) => product.finishedBatches, { nullable: false })
  @JoinColumn({ name: 'product_id' })
  product: Relation<Product>;
}
