// siesa-import.interface.ts

export interface SiesaDocumentoEntrada {
  F_CIA: string;
  F_CONSEC_AUTO_REG: string;
  f350_id_co: string;
  f350_id_tipo_docto: string;
  f350_consec_docto: number;
  f350_fecha: string; // Formato YYYYMMDD
  f350_id_tercero: string;
  f350_ind_estado: number;
  f350_ind_impresion: number;
  f350_notas: string;
  f451_id_concepto: number;
  f451_id_sucursal_prov: string;
  f451_id_tercero_comprador: string;
  f451_num_docto_referencia: string;
  f451_id_moneda_docto: string;
  f451_id_moneda_conv: string;
  f451_tasa_conv: string;
  f451_id_moneda_local: string;
  f451_tasa_local: string;
  f451_tasa_dscto_global1: string;
  f451_tasa_dscto_global2: string;
  f462_id_vehiculo: string;
  f462_id_tercero_transp: string;
  f462_id_sucursal_transp: string;
  f462_id_tercero_conductor: string;
  f462_nombre_conductor: string;
  f462_identif_conductor: string;
  f462_numero_guia: string;
  f462_cajas: string;
  f462_peso: string;
  f462_volumen: string;
  f462_valor_seguros: string;
  f462_notas: string;
  f451_ind_consignacion: string;
}

export interface SiesaMovimientoEntrada {
  F_CIA: string;
  f470_id_co: string;
  f470_id_tipo_docto: string;
  f470_consec_docto: number;
  f470_nro_registro: number;
  f470_id_bodega: string;
  f470_id_ubicacion_aux: string;
  f470_id_lote: string;
  f470_id_concepto: number;
  f470_id_motivo: string;
  f470_ind_obsequio: number;
  f470_id_co_movto: string;
  f470_id_ccosto_movto: string;
  f470_id_proyecto: string;
  f470_id_lista_precio: string;
  f470_id_unidad_precio: string;
  f470_id_unidad_medida: string;
  f470_cant_base: number;
  f470_cant_2: string;
  f470_vlr_bruto: string;
  f470_ind_naturaleza: number;
  f470_ind_solo_valor: number;
  f470_ind_impto_asumido: number;
  f470_notas: string;
  f470_desc_variable: string;
  F_DESC_ITEM: string;
  F_ID_UM_INVENTARIO: string;
  f470_id_item: string;
  f470_referencia_item: string;
  f470_codigo_barras: string;
  f470_id_ext1_detalle: string;
  f470_id_ext2_detalle: string;
  f470_id_un_movto: string;
  f470_tasa_dscto_condicionado: string;
}

export interface SiesaPayloadImportacion {
  Inicial: { F_CIA: string }[];
  Documentos: SiesaDocumentoEntrada[];
  Movimientos: SiesaMovimientoEntrada[];
  Final: { F_CIA: string }[];
}
