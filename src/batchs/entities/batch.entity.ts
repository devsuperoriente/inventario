import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Provider } from '../../providers/entities/provider.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { InventoryMovement } from '../../inventory.movement/entities/inventory.movement.entity.js';
import { RawMaterialConsumption } from '../../raw.material.consumption/entities/raw.material.consumption.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { ConservationMethod } from '../enums/conservation-method.enum.js';
import { QualityStatus } from '../enums/quality-status.enum.js';

@Entity({ name: 'batches' })
export class Batch {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, nullable: false })
  code?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'quantity_initial' })
  quantityInitial: number | string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false, default: 0, name: 'quantity_available' })
  quantityAvailable: number | string;

  @Column({ type: 'timestamp', name: 'entry_date' })
  entryDate: Date;

  @Column({ type: 'timestamp', name: 'expiration_date' })
  expirationDate: Date;

  @Column({ type: 'enum', enum: ConservationMethod, name: 'conservation_method', nullable: false })
  conservationMethod: ConservationMethod;

  // Mediciones de temperatura
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    name: 'temperature_1',
  })
  temperature1: number | string | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    name: 'temperature_2',
  })
  temperature2: number | string | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    name: 'temperature_3',
  })
  temperature3: number | string | null;

  // Promedio calculado
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    name: 'average_temperature',
  })
  averageTemperature: number | string | null;

  // Características de calidad
  @Column({
    type: 'boolean',
    default: false,
    name: 'organoleptic_characteristics',
  })
  organolepticCharacteristics: boolean;

  @Column({
    type: 'boolean',
    default: false,
    name: 'quality_certificate',
  })
  qualityCertificate: boolean;

  @Column({
    type: 'boolean',
    default: false,
    name: 'packaging_characteristics',
  })
  packagingCharacteristics: boolean;

  @Column({
    type: 'boolean',
    default: false,
    name: 'transport_characteristics',
  })
  transportCharacteristics: boolean;

  // Resultado de inspección
  @Column({
    type: 'enum',
    enum: QualityStatus,
    name: 'quality_status',
    nullable: false,
  })
  qualityStatus: QualityStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'price_unit' })
  priceUnit: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  observation: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  imageUrl: string;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP', name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Provider, (provider) => provider.batchs, { nullable: false })
  @JoinColumn({ name: 'provider_id' })
  provider: Relation<Provider>;

  @ManyToOne(() => Product, (product) => product.batchs, { nullable: false })
  @JoinColumn({ name: 'product_id' })
  product: Relation<Product>;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'verified_by' })
  verifiedBy: Relation<User>;

  @ManyToOne(() => User, (user) => user.batchs, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>;

  @OneToMany(() => InventoryMovement, (inventoryMovement) => inventoryMovement.batch)
  inventoryMovements: InventoryMovement[];

  @OneToMany(() => RawMaterialConsumption, (rawMaterial) => rawMaterial.batch)
  rawMaterials: RawMaterialConsumption[];
}

/*
Lote
-----
id
codigo_lote

producto_id
proveedor_id

cantidad_inicial
cantidad_disponible
fecha_ingreso
fecha_vencimiento
temperatura_recepcion
imagen
estado

*/
