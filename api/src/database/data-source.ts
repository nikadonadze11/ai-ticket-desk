import { DataSource, DataSourceOptions } from 'typeorm';
import 'dotenv/config';

/**
 * Single source of truth for the DB connection.
 * Imported by TypeOrmModule (app runtime) AND used by the TypeORM migration
 * CLI (which runs outside Nest), so app schema and migrations never drift.
 *
 * synchronize is false on purpose — schema changes go through reviewed,
 * reversible migration files (see package.json migration:* scripts).
 */
export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // __dirname-relative so this resolves whether run via ts-node (src/*.ts,
  // used by the migration CLI) or compiled (dist/*.js, used at runtime).
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
};

export default new DataSource(dataSourceOptions);
