import { Module } from '@nestjs/common';
import { RolesModule } from '../roles/roles.module.js';
import { SiesaController } from './controllers/siesa.controller.js';
import { SiesaService } from './services/siesa.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../products/entities/product.entity.js';
import { Provider } from '../providers/entities/provider.entity.js';
import { Batch } from '../batchs/entities/batch.entity.js';
import { SiesaConfiguration } from './entities/siesa-configuration.entity.js';

@Module({
  imports: [RolesModule, TypeOrmModule.forFeature([Product, Provider, Batch, SiesaConfiguration])],
  controllers: [SiesaController],
  providers: [SiesaService],
  exports: [SiesaService],
})
export class SiesaModule {}
