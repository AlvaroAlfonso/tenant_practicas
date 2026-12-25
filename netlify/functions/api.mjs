// Ejecuta la API de Fastify dentro de una función de Netlify, en modo demostración.
// backend/bundle/app.cjs se genera con `npm run bundle` durante el despliegue.
import api from '../../backend/bundle/app.cjs';

let servidor;

export default async (request) => {
  servidor ??= api.buildServer({ demo: true });
  const app = await servidor.catch((error) => {
    servidor = undefined;
    throw error;
  });

  const url = new URL(request.url);
  const cuerpo = await request.text();
  const respuesta = await app.inject({
    method: request.method,
    url: url.pathname + url.search,
    headers: Object.fromEntries(request.headers),
    ...(cuerpo ? { payload: cuerpo } : {}),
  });

  const headers = new Headers({ 'Cache-Control': 'no-store' });
  for (const [nombre, valor] of Object.entries(respuesta.headers)) {
    if (valor === undefined || ['content-length', 'transfer-encoding', 'connection'].includes(nombre)) continue;
    headers.set(nombre, String(valor));
  }
  const sinCuerpo = respuesta.statusCode === 204 || respuesta.statusCode === 304;
  return new Response(sinCuerpo ? null : respuesta.body, { status: respuesta.statusCode, headers });
};

export const config = {
  path: '/api/*',
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
