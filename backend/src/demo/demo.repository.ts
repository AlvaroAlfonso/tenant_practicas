import type pg from 'pg';
import { pool } from '../shared/infrastructure/database.js';
import { EMPRESAS_DEMO, PLAN_ID } from './demo.data.js';

/**
 * Deja la demostración en su estado inicial.
 * Los registros que crean los visitantes se borran pasados 30 minutos.
 */
export async function restaurarDemo(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Evita que dos visitas restauren los datos al mismo tiempo
    await client.query('SELECT pg_advisory_xact_lock(20261225)');
    await client.query(
      `INSERT INTO plan_servicio (id, nombre, codigo) VALUES ($1, 'Plan de demostración', 'DEMO')
       ON CONFLICT (id) DO NOTHING`,
      [PLAN_ID],
    );
    for (const empresa of EMPRESAS_DEMO) await restaurarEmpresa(client, empresa);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function restaurarEmpresa(client: pg.PoolClient, empresa: (typeof EMPRESAS_DEMO)[number]): Promise<void> {
  await client.query(
    `INSERT INTO tenant (id, plan_servicio_id, nombre_comercial, dominio_slug, rfc_nit, estado)
     VALUES ($1, $2, $3, $4, $5, 'activo') ON CONFLICT (id) DO NOTHING`,
    [empresa.tenantId, PLAN_ID, empresa.nombre, `demo-${empresa.clave}`, empresa.nit],
  );
  // Sin contraseña válida: a estas cuentas solo se entra por la ruta de demostración
  await client.query(
    `INSERT INTO usuario (id, tenant_id, username, nombre, email, password_hash, rol)
     VALUES ($1, $2, $3, $4, $5, 'sin-acceso-por-clave', 'empleado') ON CONFLICT (id) DO NOTHING`,
    [empresa.usuarioId, empresa.tenantId, `demo_${empresa.clave}`, empresa.usuario, `${empresa.clave}@demo.invalid`],
  );
  await client.query(
    `DELETE FROM empresa_cliente
     WHERE tenant_id = $1 AND id <> ALL($2::uuid[]) AND created_at < now() - interval '30 minutes'`,
    [empresa.tenantId, empresa.clientes.map((cliente) => cliente.id)],
  );
  for (const cliente of empresa.clientes) {
    await client.query(
      `INSERT INTO empresa_cliente (id, tenant_id, nit_rut, razon_social) VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE SET nit_rut = EXCLUDED.nit_rut, razon_social = EXCLUDED.razon_social`,
      [cliente.id, empresa.tenantId, cliente.nit, cliente.nombre],
    );
  }
}
