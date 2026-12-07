export interface SiesaProvider {
  f200_nit: string;
  f202_descripcion_sucursal: string;
}

export interface ProviderImportItem {
  reference: string;
  name: string;
}

export class SiesaProviderMapper {
  static fromSiesa(item: SiesaProvider): ProviderImportItem {
    return {
      reference: String(item.f200_nit),
      name: String(item.f202_descripcion_sucursal),
    };
  }
}
