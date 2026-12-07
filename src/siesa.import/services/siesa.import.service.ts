import { BadGatewayException, BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { SiesaService } from '../../siesa/services/siesa.service.js';
import { SIESA_QUERIES } from '../../siesa/constants/siesa-queries.js';
import { Product } from '../../products/entities/product.entity.js';

import { SiesaProductMapper } from '../mappers/siesa-product.mapper.js';
import { ImportProductsDto } from '../dto/create-product.siesa.import.dto.js';
import { MeasurementUnit } from '../../products/entities/units.measurement.entity.js';
import { ImportProviderDto } from '../dto/create-provider.siesa.import.dto.js';
import { Provider } from '../../providers/entities/provider.entity.js';

@Injectable()
export class SiesaImportService {
  constructor(
    private readonly siesaService: SiesaService,

    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,

    @InjectRepository(MeasurementUnit)
    private readonly unitsMeasurementRepository: Repository<MeasurementUnit>,

    @InjectRepository(Provider)
    private readonly providersRepository: Repository<Provider>,
  ) {}

  async consultarProductos() {
    const response = await this.siesaService.ejecutarConsulta({
      descripcion: SIESA_QUERIES.PRODUCTS,
      numPag: 3,
      tamPag: 100,
      parametros: `f120_referencia > ''390000'' AND f120_referencia < ''400000''`,
    });

    const rows = this.extractRows(response);

    const products = rows.map((item: any) => SiesaProductMapper.fromSiesa(item));

    const references = products.map((item) => item.reference);

    const existingProducts = await this.productsRepository.find({
      where: {
        code: In(references),
      },
      select: {
        code: true,
      },
    });

    const existingIds = new Set(existingProducts.map((product) => product.code));

    return {
      total: products.length,
      items: products.map((item) => ({
        ...item,
        alreadyImported: existingIds.has(item.reference),
      })),
    };
  }

  async importarMateriasPrimas(dto: ImportProductsDto) {
    const uniqueItems = [...new Map(dto.items.map((item) => [item.reference, item])).values()];

    const externalIds = uniqueItems.map((item) => item.reference);

    const existingProducts = await this.productsRepository.find({
      where: {
        code: In(externalIds),
      },
    });

    const existingIds = new Set(existingProducts.map((product) => product.code));

    const newProducts = uniqueItems.filter((item) => !existingIds.has(item.reference));

    if (newProducts.length === 0) {
      return {
        message: 'Todos los productos seleccionados ya existen.',
        imported: 0,
        skipped: uniqueItems.length,
      };
    }

    const unitEquivalences: Record<string, string> = {
      KG: 'G',
      L: 'ML',
    };

    const units = await this.unitsMeasurementRepository.find({
      select: {
        id: true,
        abbreviation: true,
      },
    });

    const unitsByAbbreviation = new Map(units.map((unit) => [unit.abbreviation.trim().toUpperCase(), unit.id]));

    const entities = newProducts.map((item) => {
      const originalUnit = item.unit?.trim().toUpperCase();

      // Convierte KG -> G y L -> ML
      const targetUnit = originalUnit ? (unitEquivalences[originalUnit] ?? originalUnit) : undefined;

      const unitId = targetUnit ? unitsByAbbreviation.get(targetUnit) : undefined;

      if (!unitId) {
        throw new BadRequestException(`No se encontró la unidad "${targetUnit}" para el producto "${item.name}"`);
      }
      return this.productsRepository.create({
        code: item.reference,
        name: item.name,
        abbreviationUnitSiesa: originalUnit,
        unitsMeasurement: { id: unitId },
        category: { id: 1 },
        stockMin: 10000,
      });
    });

    await this.productsRepository.save(entities);

    return {
      message: 'Importación completada.',
      imported: entities.length,
      skipped: uniqueItems.length - entities.length,
    };
  }

  async importarProductosTerminados(dto: ImportProductsDto) {
    const uniqueItems = [...new Map(dto.items.map((item) => [item.reference, item])).values()];

    const externalIds = uniqueItems.map((item) => item.reference);

    const existingProducts = await this.productsRepository.find({
      where: {
        code: In(externalIds),
      },
    });

    const existingIds = new Set(existingProducts.map((product) => product.code));

    const newProducts = uniqueItems.filter((item) => !existingIds.has(item.reference));

    if (newProducts.length === 0) {
      return {
        message: 'Todos los productos seleccionados ya existen.',
        imported: 0,
        skipped: uniqueItems.length,
      };
    }

    const entities = newProducts.map((item) => {
      return this.productsRepository.create({
        code: item.reference,
        name: item.name,
        unitsMeasurement: { id: 1 },
        category: { id: 3 },
        stockMin: 10,
      });
    });

    await this.productsRepository.save(entities);

    return {
      message: 'Importación completada.',
      imported: entities.length,
      skipped: uniqueItems.length - entities.length,
    };
  }

  private extractRows(response: unknown): Record<string, any>[] {
    if (Array.isArray(response)) {
      return response;
    }

    if (response && typeof response === 'object') {
      const result = response as Record<string, unknown>;

      for (const key of ['data', 'Data', 'result', 'Result']) {
        if (Array.isArray(result[key])) {
          return result[key] as Record<string, any>[];
        }
      }
    }

    throw new BadGatewayException('La respuesta de Siesa no contiene una lista de registros válida.');
  }

  async importarProveedores(dto: ImportProviderDto) {
    const uniqueItems = [...new Map(dto.items.map((item) => [item.nit, item])).values()];

    const externalIds = uniqueItems.map((item) => item.nit);

    const existingThirdParties = await this.providersRepository.find({
      where: {
        nit: In(externalIds),
      },
    });

    const existingIds = new Set(existingThirdParties.map((provider: any) => provider.nit));

    const newThirdParties = uniqueItems.filter((item) => !existingIds.has(item.nit));

    if (newThirdParties.length === 0) {
      return {
        message: 'Todos los terceros seleccionados ya existen.',
        imported: 0,
        skipped: uniqueItems.length,
      };
    }

    const entities = newThirdParties.map((item) => {
      return this.providersRepository.create({
        nit: String(item.nit),
        name: item.name,
      });
    });

    await this.providersRepository.save(entities);

    return {
      message: 'Importación completada.',
      imported: entities.length,
      skipped: uniqueItems.length - entities.length,
    };
  }
}
