import { Body, Controller, Post } from '@nestjs/common';
import { SiesaImportService } from '../services/siesa.import.service.js';
import { ImportProductsDto } from '../dto/create-product.siesa.import.dto.js';
import { ImportProviderDto } from '../dto/create-provider.siesa.import.dto.js';

@Controller('siesa/importaciones')
export class SiesaImportController {
  constructor(private readonly siesaImportService: SiesaImportService) {}

  /*@Get('productos/preview')
  consultarProductos() {
    return this.siesaImportService.consultarProductos();
  }*/

  @Post('materias-primas')
  importarMateriasPrimas(@Body() dto: ImportProductsDto) {
    return this.siesaImportService.importarMateriasPrimas(dto);
  }

  @Post('productos-terminados')
  importarProductosTerminados(@Body() dto: ImportProductsDto) {
    return this.siesaImportService.importarProductosTerminados(dto);
  }

  /*@Get('terceros/preview')
  consultarTeceros() {
    return this.siesaImportService.consultarTeceros();
  }*/

  @Post('proveedores')
  importarTeceros(@Body() dto: ImportProviderDto) {
    return this.siesaImportService.importarProveedores(dto);
  }
}
