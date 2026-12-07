import { Body, Controller, Get, Put, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { SiesaService } from '../services/siesa.service.js';
import { SIESA_QUERIES } from '../constants/siesa-queries.js';
import { UpdateSiesaApiUrlDto } from '../dtos/update-siesa-api-url.dto.js';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('siesa')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SiesaController {
  constructor(private readonly siesaService: SiesaService) {}

  @Get('configuracion/url')
  @RequirePermissions('siesa:read')
  async getApiUrl() {
    const apiUrl = await this.siesaService.getApiUrl();
    return { apiUrl };
  }

  @Put('configuracion/url')
  @RequirePermissions('siesa:update')
  updateApiUrl(@Body() updateSiesaApiUrlDto: UpdateSiesaApiUrlDto) {
    return this.siesaService.updateApiUrl(updateSiesaApiUrlDto.apiUrl);
  }

  @Get('consultas/entradas-directas')
  @RequirePermissions('siesa:read')
  consultarEntradasDirectas(@Query() query: Record<string, unknown>) {
    return this.siesaService.ejecutarConsulta({
      descripcion: SIESA_QUERIES.INVENTORY_DIRECT_ENTRIES,
      numPag: 1,
      tamPag: 1000,
      parametros: `f120_referencia > ''390000'' AND f120_referencia < ''400000''`,
    });
  }

  @Get('consultas/productos-terminados')
  @RequirePermissions('siesa:read')
  async productosTerminados(@Query() query: Record<string, unknown>) {
    const resultadosTotales = await this.siesaService.consultarProductosNuevos();
    return resultadosTotales;
  }

  @Get('consultas/materias-primas')
  @RequirePermissions('siesa:read')
  async materiasPrimas(@Query() query: Record<string, unknown>) {
    const resultadosTotales = await this.siesaService.consultarMateriasPrimas();
    return resultadosTotales;
  }

  @Get('consultas/proveedores')
  @RequirePermissions('siesa:read')
  async proveedores(@Query() query: Record<string, unknown>) {
    const resultadosTotales = await this.siesaService.consultarProveedoresNuevos();
    return resultadosTotales;
  }
}
