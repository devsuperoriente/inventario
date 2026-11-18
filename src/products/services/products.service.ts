import { BadRequestException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { CreateProductDto } from '../dto/create-product.dto.js';
import { UpdateProductDto } from '../dto/update-product.dto.js';
import { Product } from '../entities/product.entity.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  async findAll(page: number, limit: number, search?: string, categoryId?: number, unitId?: number) {
    const skip = (page - 1) * limit;

    // 1. Construimos el filtro "where" dinámicamente
    const where: any = {};

    if (search) {
      // Busca coincidencias en el nombre (ajusta 'name' si tu columna se llama diferente, ej: 'nombre' o 'code')
      where.name = ILike(`%${search}%`);
    }

    if (categoryId) {
      where.category = { id: categoryId }; // Filtra por el ID de la categoría
    }

    if (unitId) {
      where.unitsMeasurement = { id: unitId }; // Filtra por el ID de la unidad
    }

    // 2. Ejecutamos la consulta pasándole el "where"
    const [items, total] = await this.productsRepository.findAndCount({
      where, // 🟢 Agregamos los filtros aquí
      relations: {
        category: true,
        unitsMeasurement: true,
      },
      skip,
      take: limit,
    });

    return {
      items,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: {
        category: true,
        unitsMeasurement: true,
      },
    });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async findByName(name: string): Promise<Product> {
    const product = await this.productsRepository.findOne({
      // ILike busca sin distinguir mayúsculas y minúsculas.
      // Los símbolos '%' sirven para buscar coincidencias parciales (que contenga el texto).
      where: { name: ILike(`%${name}%`) },
    });

    if (!product) {
      throw new NotFoundException(`Producto con nombre "${name}" no encontrado`);
    }

    return product;
  }

  async create(createProductDto: CreateProductDto) {
    try {
      const product = await this.productsRepository.save({
        ...createProductDto,
        category: { id: createProductDto.categoryId },
        unitsMeasurement: { id: createProductDto.unitsMeasurementId },
        provider: { id: createProductDto.providerId },
      });
      return await this.productsRepository.findOne({ where: { id: product.id } });
    } catch (error) {
      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }
      throw new BadRequestException('Error al crear el producto');
    }
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    try {
      const product = await this.findOne(id);

      const { categoryId, unitsMeasurementId, providerId, ...productData } = updateProductDto;

      const updatedProduct = this.productsRepository.merge(product, productData);

      // Actualizar las relaciones solo si llegan en el DTO
      if (categoryId !== undefined) {
        updatedProduct.category = { id: categoryId } as any;
      }

      if (unitsMeasurementId !== undefined) {
        updatedProduct.unitsMeasurement = { id: unitsMeasurementId } as any;
      }

      await this.productsRepository.save(updatedProduct);

      // Retornar el producto actualizado con sus relaciones
      return await this.productsRepository.findOne({
        where: { id },
        relations: {
          category: true,
          unitsMeasurement: true,
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      if (error instanceof Error) {
        throw new UnprocessableEntityException(error.message);
      }

      throw new UnprocessableEntityException('Error al actualizar el producto');
    }
  }

  async remove(id: number) {
    const product = await this.findOne(id);
    try {
      await this.productsRepository.remove(product);
      return {
        success: true,
        message: 'Producto eliminado correctamente',
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new UnprocessableEntityException(error.message);
      }
      throw new UnprocessableEntityException('Error al eliminar el producto');
    }
  }
}
