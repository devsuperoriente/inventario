import { DataSource } from 'typeorm';
import { config } from 'dotenv';

config({
  path: `.env.${process.env.NODE_ENV || 'development'}`,
});

export default new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST, // Corregido de HOT a HOST
  port: Number.parseInt(process.env.POSTGRES_PORT || '5432', 10),
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/database/migrations/*.ts'], // Cambiado a .ts para que coincida con ts-node
  synchronize: false,
});
