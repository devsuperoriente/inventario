import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderService } from './services/order.service.js';
import { OrderController } from './controllers/order.controller.js';
import { Order } from './entities/order.entity.js';
import { OrderDetail } from './entities/details.order.entity.js';
import { OrderDetailController } from './controllers/details.order.controller.js';
import { OrderDetailService } from './services/details.order.service.js';
import { RolesModule } from '../roles/roles.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderDetail]), RolesModule],
  controllers: [OrderController, OrderDetailController],
  providers: [OrderService, OrderDetailService],
  exports: [OrderService, OrderDetailService],
})
export class OrderModule {}
