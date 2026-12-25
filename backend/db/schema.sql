-- Tablas que usa la API, reconstruidas a partir de sus consultas.
-- Se puede ejecutar varias veces sin perder datos.

CREATE TABLE IF NOT EXISTS plan_servicio (
  id uuid PRIMARY KEY,
  nombre text NOT NULL,
  codigo text NOT NULL UNIQUE,
  descripcion text,
  precio_mensual numeric(12, 2) NOT NULL DEFAULT 0,
  precio_anual numeric(12, 2) NOT NULL DEFAULT 0,
  moneda char(3) NOT NULL DEFAULT 'COP',
  activo boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS tenant (
  id uuid PRIMARY KEY,
  plan_servicio_id uuid REFERENCES plan_servicio (id),
  nombre_comercial text NOT NULL,
  razon_social text,
  dominio_slug text UNIQUE,
  rfc_nit text NOT NULL UNIQUE,
  email_principal text,
  estado text NOT NULL DEFAULT 'trial',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS usuario (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenant (id) ON DELETE CASCADE,
  username text NOT NULL UNIQUE,
  nombre text NOT NULL,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  rol text NOT NULL DEFAULT 'empleado',
  activo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS empresa_cliente (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenant (id) ON DELETE CASCADE,
  nit_rut text NOT NULL,
  razon_social text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id)
);

CREATE TABLE IF NOT EXISTS negocio (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenant (id) ON DELETE CASCADE,
  cliente_id uuid NOT NULL,
  titulo text NOT NULL,
  valor numeric(14, 2),
  etapa text NOT NULL,
  fecha_cierre_estimada timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id),
  -- El cliente debe ser de la misma empresa que el negocio
  FOREIGN KEY (tenant_id, cliente_id) REFERENCES empresa_cliente (tenant_id, id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS actividad (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenant (id) ON DELETE CASCADE,
  negocio_id uuid,
  tipo text NOT NULL,
  descripcion text,
  fecha_programada timestamptz,
  estado text NOT NULL DEFAULT 'pendiente',
  -- El negocio debe ser de la misma empresa que la actividad
  FOREIGN KEY (tenant_id, negocio_id) REFERENCES negocio (tenant_id, id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS usuario_tenant_idx ON usuario (tenant_id);
CREATE INDEX IF NOT EXISTS empresa_cliente_tenant_idx ON empresa_cliente (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS negocio_tenant_idx ON negocio (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS actividad_tenant_idx ON actividad (tenant_id, estado);
CREATE INDEX IF NOT EXISTS actividad_negocio_idx ON actividad (negocio_id);
