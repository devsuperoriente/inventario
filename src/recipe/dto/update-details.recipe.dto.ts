import { PartialType } from '@nestjs/swagger';
import { CreateRecipeDetailDto } from './create-details.recipe.dto.js';

export class UpdateRecipeDetailDto extends PartialType(CreateRecipeDetailDto) {}
