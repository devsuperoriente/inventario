import { Controller, Get, Post, Body, Param, Delete, ParseIntPipe, Put, UseGuards, Query } from '@nestjs/common';
import { ProductsService } from '../services/products.service.js';
import { CreateProductDto } from '../dto/create-product.dto.js';
import { UpdateProductDto } from '../dto/update-product.dto.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('productos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @RequirePermissions('productos:create')
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Get()
  @RequirePermissions('productos:read')
  findAll(@Query('page') page: string = '1', @Query('limit') limit: string = '10', @Query('search') search?: string, @Query('category') category?: string, @Query('unit') unit?: string) {
    return this.productsService.findAll(+page, +limit, search, category ? +category : undefined, unit ? +unit : undefined);
  }

  @Get('search/:name')
  @RequirePermissions('productos:read')
  async getProductByName(@Param('name') name: string) {
    return await this.productsService.findByName(name);
  }

  @Get(':id')
  @RequirePermissions('productos:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  @Put(':id')
  @RequirePermissions('productos:update')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  @RequirePermissions('productos:delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.remove(id);
  }
}
