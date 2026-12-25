// src/server.ts
import './load-env.js';
import { buildServer } from './app.js';

const port = Number(process.env.PORT) || 3000;
const server = await buildServer();

try {
  await server.listen({ port, host: '0.0.0.0' });
} catch (err) {
  server.log.error(err);
  process.exit(1);
}
