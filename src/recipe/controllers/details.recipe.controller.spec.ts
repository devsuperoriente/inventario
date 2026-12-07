import { Test, TestingModule } from '@nestjs/testing';
import { RecipeDetailController } from './details.recipe.controller.js';
import { RecipeDetailService } from '../services/details.recipe.service.js';

describe('DetailsRecipeController', () => {
  let controller: RecipeDetailController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RecipeDetailController],
      providers: [
        {
          provide: RecipeDetailService,
          useValue: {
            create: vi.fn(),
            findAll: vi.fn(),
            findOne: vi.fn(),
            update: vi.fn(),
            remove: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<RecipeDetailController>(RecipeDetailController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
