import { Controller, Get, Post, Body, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { DetailsRecipeService } from '../services/details.recipe.service.js';
import { CreateDetailsRecipeDto } from '../dto/create-details.recipe.dto.js';
import { UpdateDetailsRecipeDto } from '../dto/update-details.recipe.dto.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';

@Controller('detalle-receta')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DetailsRecipeController {
  constructor(private readonly detailsRecipeService: DetailsRecipeService) {}

  @RequirePermissions('details_recipe:create')
  @Post()
  create(@Body() createDetailsRecipeDto: CreateDetailsRecipeDto) {
    return this.detailsRecipeService.create(createDetailsRecipeDto);
  }

  @RequirePermissions('details_recipe:read')
  @Get()
  findAll() {
    return this.detailsRecipeService.findAll();
  }

  @RequirePermissions('details_recipe:read')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.detailsRecipeService.findOne(+id);
  }

  @RequirePermissions('details_recipe:update')
  @Put(':id')
  update(@Param('id') id: string, @Body() updateDetailsRecipeDto: UpdateDetailsRecipeDto) {
    return this.detailsRecipeService.update(+id, updateDetailsRecipeDto);
  }

  @RequirePermissions('details_recipe:delete')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.detailsRecipeService.remove(+id);
  }
}
