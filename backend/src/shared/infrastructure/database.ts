// src/shared/infrastructure/database.ts
import pg from 'pg';

const { Pool } = pg;

/**
 * Configuración centralizada del Pool de conexiones a PostgreSQL.
 */
const connectionString = process.env.DATABASE_URL;

export const pool = new Pool({
  ...(connectionString
    ? { connectionString }
    : {
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 5432,
        database: process.env.DB_NAME || 'bd_multitenant',
      }),
  max: Number(process.env.DB_POOL_MAX) || 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
  console.error('❌ [Database]: Error inesperado en el Pool de conexiones:', err);
});
