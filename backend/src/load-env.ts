// Carga las variables locales antes que el resto de módulos. En Netlify ya vienen definidas.
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: ['../.env', '../../.env'].map((ruta) => fileURLToPath(new URL(ruta, import.meta.url))) });
