// siesa-purchase.mapper.ts

import fs from 'node:fs';
import path from 'node:path';
import { SIESA_DATA_QUERIES } from '../constants/siesa-data-queries.js';
import { SiesaDocumentoEntrada, SiesaMovimientoEntrada, SiesaPayloadImportacion } from '../interfaces/siesa-import.interface.js';

// Esta es la interfaz con los datos "limpios" de tu app
export interface CompraAppDto {
  fecha: Date;
  nitProveedor: string;
  lote: string;
  items: {
    referencia: string;
    unidad: string;
    cantidad: number;
    valorBruto: number;
  }[];
}

export class SiesaPurchaseMapper {

  static toSiesaPayload(compra: CompraAppDto): SiesaPayloadImportacion {
    // Formatear fecha a YYYYMMDD
    const fechaFormat = compra.fecha.toISOString().slice(0, 10).replace(/-/g, '');

    const documento: SiesaDocumentoEntrada = {
      F_CIA: SIESA_DATA_QUERIES.F_CIA,
      F_CONSEC_AUTO_REG: SIESA_DATA_QUERIES.F_CONSEC_AUTO_REG,
      f350_id_co: SIESA_DATA_QUERIES.F350_ID_CO,
      f350_id_tipo_docto: SIESA_DATA_QUERIES.F350_ID_TIPO_DOCTO,
      f350_consec_docto: SIESA_DATA_QUERIES.F350_CONSEC_DOCTO,
      f350_fecha: fechaFormat,
      f350_id_tercero: compra.nitProveedor,
      f350_ind_estado: SIESA_DATA_QUERIES.F350_IND_ESTADO,
      f350_ind_impresion: SIESA_DATA_QUERIES.F350_IND_IMPRESION,
      f350_notas: '',
      f451_id_concepto: SIESA_DATA_QUERIES.F451_ID_CONCEPTO,
      f451_id_sucursal_prov: SIESA_DATA_QUERIES.F451_ID_SUCURSAL_PROV,
      f451_id_tercero_comprador: SIESA_DATA_QUERIES.F451_ID_TERCERO_COMPRADOR,
      f451_num_docto_referencia: compra.lote,
      f451_id_moneda_docto: SIESA_DATA_QUERIES.F451_ID_MONEDA_DOCTO,
      f451_id_moneda_conv: SIESA_DATA_QUERIES.F451_ID_MONEDA_CONV,
      f451_tasa_conv: '',
      f451_id_moneda_local: SIESA_DATA_QUERIES.F541_ID_MONEDA_LOCAL,
      f451_tasa_local: '',
      f451_tasa_dscto_global1: '',
      f451_tasa_dscto_global2: '',
      f462_id_vehiculo: '',
      f462_id_tercero_transp: '',
      f462_id_sucursal_transp: '',
      f462_id_tercero_conductor: '',
      f462_nombre_conductor: '',
      f462_identif_conductor: '',
      f462_numero_guia: '',
      f462_cajas: '',
      f462_peso: '',
      f462_volumen: '',
      f462_valor_seguros: '',
      f462_notas: '',
      f451_ind_consignacion: '',
    };

    const movimientos: SiesaMovimientoEntrada[] = compra.items.map((item, index) => ({
      F_CIA: SIESA_DATA_QUERIES.F_CIA,
      f470_id_co: SIESA_DATA_QUERIES.F470_ID_CO,
      f470_id_tipo_docto: SIESA_DATA_QUERIES.F470_ID_TIPO_DOCTO,
      f470_consec_docto: SIESA_DATA_QUERIES.F470_CONSEC_DOCTO,
      f470_nro_registro: SIESA_DATA_QUERIES.F470_NRO_REGISTRO + index,
      f470_id_bodega: SIESA_DATA_QUERIES.F470_ID_BODEGA,
      f470_id_ubicacion_aux: '',
      f470_id_lote: '',
      f470_id_concepto: SIESA_DATA_QUERIES.F470_ID_CONCEPTO,
      f470_id_motivo: SIESA_DATA_QUERIES.F470_ID_MOTIVO,
      f470_ind_obsequio: SIESA_DATA_QUERIES.F470_IND_OBSEQUIO,
      f470_id_co_movto: SIESA_DATA_QUERIES.F470_ID_CO_MOVTO,
      f470_id_ccosto_movto: '',
      f470_id_proyecto: '',
      f470_id_lista_precio: '',
      f470_id_unidad_precio: '',
      f470_id_unidad_medida: item.unidad,
      f470_cant_base: item.cantidad,
      f470_cant_2: '',
      f470_vlr_bruto: String(item.valorBruto),
      f470_ind_naturaleza: SIESA_DATA_QUERIES.F470_IND_NATURALEZA,
      f470_ind_solo_valor: SIESA_DATA_QUERIES.F470_IND_SOLO_VALOR,
      f470_ind_impto_asumido: SIESA_DATA_QUERIES.F470_IND_IMPTO_ASUMIDO,
      f470_notas: '',
      f470_desc_variable: '',
      F_DESC_ITEM: '',
      F_ID_UM_INVENTARIO: '',
      f470_id_item: '',
      f470_referencia_item: item.referencia,
      f470_codigo_barras: '',
      f470_id_ext1_detalle: '',
      f470_id_ext2_detalle: '',
      f470_id_un_movto: SIESA_DATA_QUERIES.F470_ID_UN_MOVTO,
      f470_tasa_dscto_condicionado: '',
    }));

    return {
      Inicial: [{ F_CIA: SIESA_DATA_QUERIES.F_CIA }],
      Documentos: [documento],
      Movimientos: movimientos,
      Final: [{ F_CIA: SIESA_DATA_QUERIES.F_CIA }],
    };
  }
}
