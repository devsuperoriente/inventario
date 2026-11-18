import { Body, Controller, Post } from '@nestjs/common';
import { SiesaImportService } from '../services/siesa.import.service.js';
import { ImportProductsDto } from '../dto/create-product.siesa.import.dto.js';
import { ImportThirdPartyDto } from '../dto/create-provider.siesa.import.dto.js';

@Controller('siesa/importaciones')
export class SiesaImportController {
  constructor(private readonly siesaImportService: SiesaImportService) {}

  /*@Get('productos/preview')
  consultarProductos() {
    return this.siesaImportService.consultarProductos();
  }*/

  @Post('productos')
  importarProductos(@Body() dto: ImportProductsDto) {
    return this.siesaImportService.importarProductos(dto);
  }

  /*@Get('terceros/preview')
  consultarTeceros() {
    return this.siesaImportService.consultarTeceros();
  }*/

  @Post('terceros')
  importarTeceros(@Body() dto: ImportThirdPartyDto) {
    return this.siesaImportService.importarTeceros(dto);
  }
}
