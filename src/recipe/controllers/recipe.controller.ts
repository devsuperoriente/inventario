import { Controller, Get, Post, Body, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { RecipeService } from '../services/recipe.service.js';
import { CreateRecipeDto } from '../dto/create-recipe.dto.js';
import { UpdateRecipeDto } from '../dto/update-recipe.dto.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('recetas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class RecipeController {
  constructor(private readonly recipeService: RecipeService) {}

  @Post()
  @RequirePermissions('recetas:create')
  create(@Body() createRecipeDto: CreateRecipeDto) {
    return this.recipeService.create(createRecipeDto);
  }

  @Get()
  @RequirePermissions('recetas:read')
  findAll() {
    return this.recipeService.findAll();
  }

  @Get(':id')
  @RequirePermissions('recetas:read')
  findOne(@Param('id') id: string) {
    return this.recipeService.findOne(+id);
  }

  @Put(':id')
  @RequirePermissions('recetas:update')
  update(@Param('id') id: string, @Body() updateRecipeDto: UpdateRecipeDto) {
    return this.recipeService.update(+id, updateRecipeDto);
  }

  @Delete(':id')
  @RequirePermissions('recetas:delete')
  remove(@Param('id') id: string) {
    return this.recipeService.remove(+id);
  }
}
