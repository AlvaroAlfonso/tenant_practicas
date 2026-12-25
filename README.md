# CRM multi-tenant

Varias empresas usan el mismo sistema y cada una ve solo sus datos. API en Fastify con arquitectura hexagonal, interfaz en Angular y base de datos PostgreSQL.

## Ejecutar en local

Necesitas Node.js 22 y PostgreSQL.

1. Copia `backend/.env.example` como `backend/.env` y completa los valores.
2. Prepara la base de datos y enciende la API:

```bash
cd backend
npm ci
npm run db:setup
npm run dev
```

3. En otra terminal, abre la interfaz en `http://localhost:4200`:

```bash
cd frontend
npm ci
npm start
```

## Demostración en Netlify

`netlify.toml` contiene la configuración. Solo hay que definir dos variables de entorno:

- `DATABASE_URL`: conexión a PostgreSQL.
- `JWT_SECRET`: texto largo y aleatorio.

La demostración usa datos ficticios, no permite registrar empresas y borra lo que agregan los visitantes. Usa una base de datos exclusiva para ella.
