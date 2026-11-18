import { BadGatewayException, BadRequestException, GatewayTimeoutException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Env } from '../../env.model.js';
import { ExecuteSiesaQueryDto } from '../entities/execute-siesa-query.dto.js';
import { SIESA_QUERIES } from '../constants/siesa-queries.js';
import { SiesaProductMapper } from '../../siesa.import/mappers/siesa-product.mapper.js';
import { In, Repository } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { SiesaThirdPartyMapper } from '../../siesa.import/mappers/siesa-provider.mapper.js';
import { Provider } from '../../providers/entities/provider.entity.js';

const DEFAULT_API_URL = 'https://serviciosqa.siesacloud.com/api/siesa/v3/ejecutarconsultaestandar';

const DEFAULT_COMPANY_ID = '8193';

const MAX_PAGE_SIZE = 100;
const MAX_ADDITIONAL_PARAMETERS = 20;
const MAX_PARAMETER_LENGTH = 2000;
const REQUEST_TIMEOUT_MS = 15_000;

const RESERVED_PARAMETERS = new Set(['idcompania', 'descripcion', 'paginacion', 'numpag', 'tampag', 'params']);

@Injectable()
export class SiesaService {
  private readonly apiUrl: URL;
  private readonly companyId: string;
  private readonly conniKey: string;
  private readonly conniToken: string;

  constructor(
    private readonly configService: ConfigService<Env>,
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,

    @InjectRepository(Provider)
    private readonly providersRepository: Repository<Provider>,
  ) {
    const apiUrl = this.configService.get('SIESA_API_URL', { infer: true }) ?? DEFAULT_API_URL;

    try {
      this.apiUrl = new URL(apiUrl);
    } catch {
      throw new InternalServerErrorException('La URL de Siesa no tiene un formato válido.');
    }

    if (this.apiUrl.protocol !== 'https:' || this.apiUrl.username || this.apiUrl.password || this.apiUrl.hash) {
      throw new Error('SIESA_API_URL debe ser una URL HTTPS válida.');
    }

    this.companyId = (this.configService.get('SIESA_COMPANY_ID', { infer: true }) ?? DEFAULT_COMPANY_ID).trim();

    this.conniKey = this.configService.getOrThrow('CONNI_KEY', { infer: true });

    this.conniToken = this.configService.getOrThrow('CONNI_TOKEN', { infer: true });

    if (!this.companyId || !this.conniKey.trim() || !this.conniToken.trim()) {
      throw new Error('La configuración de Siesa contiene valores vacíos.');
    }
  }

  // En siesa.service.ts
  async consultarProductosNuevos() {
    const tamPag = 100;

    // 1. Función recursiva para traer TODAS las páginas de Siesa
    const obtenerResultados = async (numPag: number, acumulados: any[] = []): Promise<any[]> => {
      const response = await this.ejecutarConsulta({
        descripcion: SIESA_QUERIES.PRODUCTS,
        numPag,
        tamPag,
        parametros: `f120_referencia > ''390000'' AND f120_referencia < ''400000''`,
      });

      // Usamos tu método extractRows para sacar el arreglo de la respuesta
      const items = this.extractRows(response) || [];

      if (items.length === 0) {
        return acumulados;
      }

      const resultados = acumulados.concat(items);
      return items.length < tamPag ? resultados : obtenerResultados(numPag + 1, resultados);
    };

    // 2. Ejecutamos la recursión para obtener el listado crudo completo
    const todosLosItemsSiesa = await obtenerResultados(1);

    // Si Siesa no devolvió nada, cortamos aquí
    if (todosLosItemsSiesa.length === 0) {
      return { totalNuevos: 0, items: [] };
    }

    // 3. Mapeamos la data cruda a tu modelo de productos
    const products = todosLosItemsSiesa.map((item: any) => SiesaProductMapper.fromSiesa(item));
    const references = products.map((item) => item.reference);

    // 4. Consultamos en base de datos cuáles referencias YA existen
    const existingProducts = await this.productsRepository.find({
      where: {
        code: In(references),
      },
      select: {
        code: true,
      },
    });

    const existingIds = new Set(existingProducts.map((product) => product.code));

    // 5. FILTRAMOS para quedarnos SOLO con los que NO existen en el Set
    const nuevosProductos = products.filter((item) => !existingIds.has(item.reference));

    // 6. Retornamos únicamente los nuevos
    return {
      totalNuevos: nuevosProductos.length,
      items: nuevosProductos,
    };
  }

  async consultarTercerosNuevos() {
    const tamPag = 100;

    // 1. Función recursiva para traer TODAS las páginas de Siesa
    const obtenerResultados = async (numPag: number, acumulados: any[] = []): Promise<any[]> => {
      const response = await this.ejecutarConsulta({
        descripcion: SIESA_QUERIES.THIRD_PARTIES,
        numPag,
        tamPag,
      });

      // Usamos tu método extractRows para sacar el arreglo de la respuesta
      const items = this.extractRows(response) || [];

      if (items.length === 0) {
        return acumulados;
      }

      const resultados = acumulados.concat(items);
      return items.length < tamPag ? resultados : obtenerResultados(numPag + 1, resultados);
    };

    // 2. Ejecutamos la recursión para obtener el listado crudo completo
    const todosLosItemsSiesa = await obtenerResultados(1);

    // Si Siesa no devolvió nada, cortamos aquí
    if (todosLosItemsSiesa.length === 0) {
      return { totalNuevos: 0, items: [] };
    }

    // 3. Mapeamos la data cruda a tu modelo de productos
    const thirdParties = todosLosItemsSiesa.map((item: any) => SiesaThirdPartyMapper.fromSiesa(item));
    const references = thirdParties.map((item) => item.reference);

    // 4. Consultamos en base de datos cuáles referencias YA existen
    const existingThirdParties = await this.providersRepository.find({
      where: {
        nit: In(references),
      },
      select: {
        nit: true,
      },
    });

    const existingIds = new Set(existingThirdParties.map((thirdParty) => thirdParty.nit));

    // 5. FILTRAMOS para quedarnos SOLO con los que NO existen en el Set
    const nuevosTerceros = thirdParties.filter((item) => !existingIds.has(item.reference));

    // 6. Retornamos únicamente los nuevos
    return {
      totalNuevos: nuevosTerceros.length,
      items: nuevosTerceros,
    };
  }

  /**
   * Ejecuta cualquier consulta estándar de Siesa.
   */
  async ejecutarConsulta(query: ExecuteSiesaQueryDto): Promise<unknown> {
    const { descripcion, numPag = 1, tamPag = MAX_PAGE_SIZE, parametros } = query;

    this.validateQuery(query);

    const url = new URL(this.apiUrl);

    url.searchParams.set('idCompania', this.companyId);
    url.searchParams.set('descripcion', descripcion.trim());

    url.searchParams.set('paginacion', `numPag=${numPag}|tamPag=${tamPag}`);

    if (parametros?.trim()) {
      url.searchParams.set('parametros', parametros.trim());
    }

    return this.sendRequest(url);
  }

  /**
   * Valida los parámetros de la consulta.
   */
  private validateQuery(query: ExecuteSiesaQueryDto): void {
    if (typeof query.descripcion !== 'string' || !query.descripcion.trim()) {
      throw new BadRequestException('La descripción de la consulta es obligatoria.');
    }

    if (query.descripcion.length > 150) {
      throw new BadRequestException('La descripción de la consulta es demasiado larga.');
    }

    this.validatePagination(query.numPag, 'numPag', Number.MAX_SAFE_INTEGER);
    this.validatePagination(query.tamPag, 'tamPag', MAX_PAGE_SIZE);

    if (query.parametros !== undefined) {
      if (typeof query.parametros !== 'string' || query.parametros.length > MAX_PARAMETER_LENGTH) {
        throw new BadRequestException('El parámetro parametros debe ser texto de máximo 2000 caracteres.');
      }
    }

    const additionalParameters = Object.entries(query).filter(([key]) => !['descripcion', 'numPag', 'tamPag', 'parametros'].includes(key));

    if (additionalParameters.length > MAX_ADDITIONAL_PARAMETERS) {
      throw new BadRequestException('Se excedió el número máximo de parámetros adicionales.');
    }

    for (const [key] of additionalParameters) {
      if (!/^[a-zA-Z]\w{0,49}$/.test(key) || RESERVED_PARAMETERS.has(key.toLowerCase())) {
        throw new BadRequestException(`El parámetro adicional "${key}" no es válido.`);
      }
    }
  }

  /**
   * Valida la paginación.
   */
  private validatePagination(value: number | undefined, name: string, max: number): void {
    if (value === undefined) {
      return;
    }

    if (!Number.isSafeInteger(value) || value < 1 || value > max) {
      throw new BadRequestException(`${name} debe estar entre 1 y ${max}.`);
    }
  }

  /**
   * Ejecuta la petición HTTP a Siesa.
   */
  private async sendRequest(url: URL): Promise<unknown> {
    const timeoutSignal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);

    let response: Response;

    try {
      response = await fetch(url, {
        method: 'GET',
        headers: {
          accept: 'application/json',
          connikey: this.conniKey,
          conniToken: this.conniToken,
        },
        signal: timeoutSignal,
      });
    } catch {
      if (timeoutSignal.aborted) {
        throw new GatewayTimeoutException('La consulta a Siesa excedió el tiempo de espera.');
      }

      throw new BadGatewayException('No fue posible comunicarse con Siesa.');
    }

    if (!response.ok) {
      throw new BadGatewayException(`Siesa respondió con el estado HTTP ${response.status}.`);
    }

    let body: string;

    try {
      body = await response.text();
    } catch {
      if (timeoutSignal.aborted) {
        throw new GatewayTimeoutException('La consulta a Siesa excedió el tiempo de espera.');
      }

      throw new BadGatewayException('Siesa envió una respuesta incompleta.');
    }

    if (!response.headers.get('content-type')?.toLowerCase().includes('json')) {
      return body;
    }

    try {
      return JSON.parse(body) as unknown;
    } catch {
      throw new BadGatewayException('Siesa devolvió una respuesta JSON inválida.');
    }
  }

  private extractRows(response: unknown): Record<string, any>[] {
    if (Array.isArray(response)) {
      return response;
    }

    if (response && typeof response === 'object') {
      const result = response as any;

      // 🟢 NUEVO: Verificamos la estructura específica de Siesa (detalle.Table)
      if (result.detalle && Array.isArray(result.detalle.Table)) {
        return result.detalle.Table;
      }

      // Mantenemos tu validación original por si otros endpoints devuelven 'data' o 'result'
      for (const key of ['data', 'Data', 'result', 'Result']) {
        if (Array.isArray(result[key])) {
          return result[key] as Record<string, any>[];
        }
      }
    }

    throw new BadGatewayException('La respuesta de Siesa no contiene una lista de registros válida.');
  }
}
