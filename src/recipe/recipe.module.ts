import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecipeService } from './services/recipe.service.js';
import { RecipeController } from './controllers/recipe.controller.js';
import { Recipe } from './entities/recipe.entity.js';
import { RecipeDetail } from './entities/details.recipe.entity.js';
import { RecipeDetailController } from './controllers/details.recipe.controller.js';
import { RecipeDetailService } from './services/details.recipe.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Recipe, RecipeDetail])],
  controllers: [RecipeController, RecipeDetailController],
  providers: [RecipeService, RecipeDetailService],
  exports: [RecipeService, RecipeDetailService],
})
export class RecipeModule {}
