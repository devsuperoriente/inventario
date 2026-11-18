export interface SiesaThirdParty {
  f200_nit: string;
  f200_razon_social: string;
}

export interface ThirdPartyImportItem {
  reference: string;
  name: string;
}

export class SiesaThirdPartyMapper {
  static fromSiesa(item: SiesaThirdParty): ThirdPartyImportItem {
    return {
      reference: String(item.f200_nit),
      name: String(item.f200_razon_social),
    };
  }
}
