export interface SiesaProduct {
  f120_referencia: string;
  f120_descripcion: string;
  f120_id_unidad_inventario: string;
  f120_id_unidad_orden?: string;
}

export interface ProductImportItem {
  reference: string;
  name: string;
  unitSiesa: string | null;
  unit: string | null;
}

export class SiesaProductMapper {
  static fromSiesa(item: SiesaProduct): ProductImportItem {
    return {
      reference: String(item.f120_referencia),
      name: String(item.f120_descripcion),
      unitSiesa: item.f120_id_unidad_inventario ?? null,
      unit: item.f120_id_unidad_orden ?? null,
    };
  }
}
