// Comprueba contra un PostgreSQL real que una empresa no puede ver ni modificar datos de otra.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { FastifyInstance } from 'fastify';
import { buildServer } from '../src/app.js';
import { EMPRESAS_DEMO } from '../src/demo/demo.data.js';
import { pool } from '../src/shared/infrastructure/database.js';

const [andina, caribe] = EMPRESAS_DEMO;
const clienteAndina = andina.clientes[0].id;

let app: FastifyInstance;
let tokenAndina: string;
let tokenCaribe: string;

const pedir = (method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', url: string, token?: string, payload?: object) =>
  app.inject({ method, url, payload, headers: token ? { authorization: `Bearer ${token}` } : {} });

async function entrar(empresa: string): Promise<string> {
  const respuesta = await pedir('POST', '/api/demo/login', undefined, { empresa });
  assert.equal(respuesta.statusCode, 200);
  return respuesta.json().token;
}

async function crearNegocio(): Promise<string> {
  const respuesta = await pedir('POST', '/api/deals', tokenAndina, {
    clienteId: clienteAndina, titulo: 'Prueba', valor: 100, etapa: 'Prospecto',
  });
  assert.equal(respuesta.statusCode, 201);
  return respuesta.json().id;
}

before(async () => {
  app = await buildServer({ demo: true });
  tokenAndina = await entrar(andina.clave);
  tokenCaribe = await entrar(caribe.clave);
});

after(async () => {
  await pool.query("DELETE FROM negocio WHERE titulo = 'Prueba'");
  await app.close();
  await pool.end();
});

test('cada empresa lista solo sus clientes', async () => {
  for (const [empresa, token] of [[andina, tokenAndina], [caribe, tokenCaribe]] as const) {
    const { customers } = (await pedir('GET', '/api/customers', token)).json();
    assert.ok(customers.length >= empresa.clientes.length);
    assert.ok(customers.every((cliente: { tenantId: string }) => cliente.tenantId === empresa.tenantId));
  }
});

test('una empresa no puede leer, editar ni borrar el cliente de otra', async () => {
  const url = `/api/customers/${clienteAndina}`;
  assert.equal((await pedir('GET', url, tokenCaribe)).statusCode, 404);
  assert.ok((await pedir('PUT', url, tokenCaribe, { nombre: 'Cambio', empresa: '1' })).statusCode >= 400);
  assert.ok((await pedir('DELETE', url, tokenCaribe)).statusCode >= 400);

  const original = (await pedir('GET', url, tokenAndina)).json();
  assert.equal(original.customer.razonSocial, andina.clientes[0].nombre);
});

test('una empresa no puede crear un negocio con el cliente de otra', async () => {
  const respuesta = await pedir('POST', '/api/deals', tokenCaribe, {
    clienteId: clienteAndina, titulo: 'Prueba', valor: 1, etapa: 'Prospecto',
  });
  assert.equal(respuesta.statusCode, 400);
});

test('una empresa no puede tocar el negocio de otra', async () => {
  const negocioId = await crearNegocio();
  const actividad = { tipo: 'Llamada', descripcion: 'x', negocioId };
  const tarea = { titulo: 'Tarea', descripcion: 'x', fechaVencimiento: '2030-01-01', negocioId };

  assert.equal((await pedir('POST', '/api/activities', tokenCaribe, actividad)).statusCode, 400);
  assert.equal((await pedir('POST', '/api/tasks', tokenCaribe, tarea)).statusCode, 400);
  assert.equal((await pedir('GET', `/api/activities/timeline/${negocioId}`, tokenCaribe)).json().count, 0);

  await pedir('PATCH', `/api/deals/${negocioId}/stage`, tokenCaribe, { etapa: 'Ganado' });
  const { rows } = await pool.query('SELECT etapa FROM negocio WHERE id = $1', [negocioId]);
  assert.equal(rows[0].etapa, 'Prospecto');

  assert.equal((await pedir('POST', '/api/activities', tokenAndina, actividad)).statusCode, 201);
});

test('sin un token válido no hay acceso', async () => {
  assert.equal((await pedir('GET', '/api/customers')).statusCode, 401);
  assert.equal((await pedir('GET', '/api/customers', `${tokenAndina}x`)).statusCode, 401);
});

test('un empleado no puede registrar miembros ni ver métricas', async () => {
  assert.equal((await pedir('POST', '/api/auth/members', tokenAndina, {})).statusCode, 403);
  assert.equal((await pedir('GET', '/api/dashboard/pipeline-revenue', tokenAndina)).statusCode, 403);
});

test('la demostración no permite registrar empresas', async () => {
  assert.equal((await pedir('POST', '/api/auth/register-tenant', undefined, {})).statusCode, 404);
});
