// Crea las tablas y carga los datos ficticios. Se ejecuta en cada despliegue de Netlify.
import './load-env.js';
import { readFile } from 'node:fs/promises';

if (!process.env.DATABASE_URL) {
  console.error('Falta la variable de entorno DATABASE_URL.');
  process.exit(1);
}

const { pool } = await import('./shared/infrastructure/database.js');
const { restaurarDemo } = await import('./demo/demo.repository.js');

try {
  await pool.query(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  await restaurarDemo();
  console.log('Base de datos lista.');
} finally {
  await pool.end();
}
