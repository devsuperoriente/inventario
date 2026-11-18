import { Controller, Get, Post, Body, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { RecipeService } from '../services/recipe.service.js';
import { CreateRecipeDto } from '../dto/create-recipe.dto.js';
import { UpdateRecipeDto } from '../dto/update-recipe.dto.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';

@Controller('recetas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RecipeController {
  constructor(private readonly recipeService: RecipeService) {}

  @RequirePermissions('recipes:create')
  @Post()
  create(@Body() createRecipeDto: CreateRecipeDto) {
    return this.recipeService.create(createRecipeDto);
  }

  @RequirePermissions('recipes:read')
  @Get()
  findAll() {
    return this.recipeService.findAll();
  }

  @RequirePermissions('recipes:read')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.recipeService.findOne(+id);
  }

  @RequirePermissions('recipes:update')
  @Put(':id')
  update(@Param('id') id: string, @Body() updateRecipeDto: UpdateRecipeDto) {
    return this.recipeService.update(+id, updateRecipeDto);
  }

  @RequirePermissions('recipes:delete')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.recipeService.remove(+id);
  }
}
