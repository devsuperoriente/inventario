import { Controller, Get, Post, Body, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { RecipeDetailService } from '../services/details.recipe.service.js';
import { CreateRecipeDetailDto } from '../dto/create-details.recipe.dto.js';
import { UpdateRecipeDetailDto } from '../dto/update-details.recipe.dto.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('detalle-receta')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class RecipeDetailController {
  constructor(private readonly detailsRecipeService: RecipeDetailService) {}

  @Post()
  @RequirePermissions('detalle-receta:create')
  create(@Body() createDetailsRecipeDto: CreateRecipeDetailDto) {
    return this.detailsRecipeService.create(createDetailsRecipeDto);
  }

  @Get()
  @RequirePermissions('detalle-receta:read')
  findAll() {
    return this.detailsRecipeService.findAll();
  }

  @Get(':id')
  @RequirePermissions('detalle-receta:read')
  findOne(@Param('id') id: string) {
    return this.detailsRecipeService.findOne(+id);
  }

  @Put(':id')
  @RequirePermissions('detalle-receta:update')
  update(@Param('id') id: string, @Body() updateDetailsRecipeDto: UpdateRecipeDetailDto) {
    return this.detailsRecipeService.update(+id, updateDetailsRecipeDto);
  }

  @Delete(':id')
  @RequirePermissions('detalle-receta:delete')
  remove(@Param('id') id: string) {
    return this.detailsRecipeService.remove(+id);
  }
}
