export interface Env {
  MY_VAR: string;
  POSTGRES_HOST: string;
  POSTGRES_PORT: number;
  POSTGRES_USER: string;
  POSTGRES_PASSWORD: string;
  POSTGRES_DB: string;
  JWT_SECRET: string;
  CONNI_KEY: string;
  CONNI_TOKEN: string;
  SIESA_API_URL?: string;
  SIESA_COMPANY_ID?: string;
  SIESA_QUERY_DESCRIPTION?: string;
  REFERENCIA?: string;
}
