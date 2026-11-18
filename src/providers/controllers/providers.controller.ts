import { Controller, Get, Post, Body, Param, Delete, ParseIntPipe, Put, Query } from '@nestjs/common';
import { ProvidersService } from '../services/providers.service.js';
import { CreateProviderDto } from '../dto/create-provider.dto.js';
import { UpdateProviderDto } from '../dto/update-provider.dto.js';

@Controller('proveedores')
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  @Get()
  findAll(@Query('page') page: string = '1', @Query('limit') limit: string = '10', @Query('search') search?: string) {
    return this.providersService.findAll(+page, +limit, search);
  }

  @Get(':id')
  getProviderById(@Param('id', ParseIntPipe) id: number) {
    return this.providersService.findOne(id);
  }

  @Post()
  create(@Body() createProviderDto: CreateProviderDto) {
    return this.providersService.create(createProviderDto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateProviderDto: UpdateProviderDto) {
    return this.providersService.update(id, updateProviderDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.providersService.remove(id);
  }
}
