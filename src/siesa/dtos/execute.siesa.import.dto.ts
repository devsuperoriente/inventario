export interface ExecuteSiesaImportDto {
  idDocumento: string | number;
  nombreDocumento: string;
  // El payload puede ser un objeto JSON o un string XML,
  // dependiendo de cómo esté configurado tu conector en Siesa.
  datos: any;
}
