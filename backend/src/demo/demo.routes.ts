import type { FastifyInstance } from 'fastify';
import { EMPRESAS_DEMO } from './demo.data.js';
import { restaurarDemo } from './demo.repository.js';

/**
 * Rutas que solo existen en la demostración pública.
 * Permiten entrar a una empresa ficticia sin usuario ni contraseña.
 */
export function registrarRutasDemo(server: FastifyInstance): void {
  server.get('/api/demo', async () => ({
    empresas: EMPRESAS_DEMO.map(({ clave, nombre }) => ({ clave, nombre })),
  }));

  server.post('/api/demo/login', async (request, reply) => {
    const { empresa: clave } = (request.body ?? {}) as { empresa?: string };
    const empresa = EMPRESAS_DEMO.find((item) => item.clave === clave);
    if (!empresa) return reply.status(400).send({ error: 'Bad Request', message: 'Empresa de demostración no válida.' });

    try {
      await restaurarDemo();
    } catch (error) {
      request.log.error(error);
      return reply.status(503).send({ error: 'Service Unavailable', message: 'La demostración no está disponible. Inténtalo en un momento.' });
    }

    const user = { id: empresa.usuarioId, nombre: empresa.usuario, rol: 'empleado', tenantId: empresa.tenantId };
    const token = server.jwt.sign({ id: user.id, rol: user.rol, tenantId: user.tenantId }, { expiresIn: '2h' });
    return { token, user };
  });
}
