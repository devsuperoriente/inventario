import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RequirePermissions } from '../../roles/decorators/require-permissions.decorator.js';
import { RolesGuard } from '../../roles/guards/roles.guard.js';
import { SiesaService } from '../services/siesa.service.js';
import { SIESA_QUERIES } from '../constants/siesa-queries.js';

@Controller('siesa')
//@UseGuards(JwtAuthGuard, RolesGuard)
//@RequirePermissions('batches:manage')
export class SiesaController {
  constructor(private readonly siesaService: SiesaService) {}

  @Get('consultas/entradas-directas')
  consultarEntradasDirectas(@Query() query: Record<string, unknown>) {
    return this.siesaService.ejecutarConsulta({
      descripcion: SIESA_QUERIES.INVENTORY_DIRECT_ENTRIES,
      numPag: 1,
      tamPag: 1000,
      parametros: `f120_referencia > ''390000'' AND f120_referencia < ''400000''`,
    });
  }

  // En el controller
  @Get('consultas/productos-items')
  async productosItems(@Query() query: Record<string, unknown>) {
    const resultadosTotales = await this.siesaService.consultarProductosNuevos();
    return resultadosTotales;
  }

  @Get('consultas/terceros')
  async terceros(@Query() query: Record<string, unknown>) {
    const resultadosTotales = await this.siesaService.consultarTercerosNuevos();
    return resultadosTotales;
  }
}
