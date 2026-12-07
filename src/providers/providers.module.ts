import { Module } from '@nestjs/common';
import { ProvidersController } from './controllers/providers.controller.js';
import { Provider } from './entities/provider.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProvidersService } from './services/providers.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Provider])],
  controllers: [ProvidersController],
  providers: [ProvidersService],
  exports: [ProvidersService],
})
export class ProvidersModule {}
