import { Module } from '@nestjs/common';
import { ProductsService } from './services/products.service.js';
import { ProductsController } from './controllers/products.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity.js';
import { MeasurementUnit } from './entities/units.measurement.entity.js';
import { Category } from './entities/category.entity.js';
import { CategorysController } from './controllers/categories.controller.js';
import { CategorysService } from './services/categories.service.js';
import { MeasurementUnitController } from './controllers/units.measurement.controller.js';
import { MeasurementUnitService } from './services/units.measurement.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Product, Category, MeasurementUnit])],
  controllers: [ProductsController, CategorysController, MeasurementUnitController],
  providers: [ProductsService, CategorysService, MeasurementUnitService],
  exports: [ProductsService, CategorysService, MeasurementUnitService],
})
export class ProductsModule {}
