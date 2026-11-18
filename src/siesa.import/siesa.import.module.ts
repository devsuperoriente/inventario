import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SiesaModule } from '../siesa/siesa.module.js';
import { ProductsModule } from '../products/products.module.js';
import { Product } from '../products/entities/product.entity.js';

import { SiesaImportController } from './controllers/siesa.import.controller.js';
import { SiesaImportService } from './services/siesa.import.service.js';
import { UnitsMeasurement } from '../products/entities/units.measurement.entity.js';
import { Provider } from '../providers/entities/provider.entity.js';

@Module({
  imports: [SiesaModule, ProductsModule, TypeOrmModule.forFeature([Product, UnitsMeasurement, Provider])],
  controllers: [SiesaImportController],
  providers: [SiesaImportService],
  exports: [SiesaImportService],
})
export class SiesaImportModule {}
