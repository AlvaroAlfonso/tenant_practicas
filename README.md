# CRM multi-tenant

Un CRM que varias empresas usan al mismo tiempo, donde cada una ve solo sus propios datos. Lo desarrollé completo, desde la base de datos hasta la interfaz, durante mis prácticas empresariales en Active Process (abril a julio de 2026).

[![CI](https://github.com/AlvaroAlfonso/tenant_practicas/actions/workflows/ci.yml/badge.svg)](https://github.com/AlvaroAlfonso/tenant_practicas/actions/workflows/ci.yml)

**[Ver la demo](https://tenantpracticas.netlify.app/login)** | [Portafolio](https://alvaroalfonso.github.io/)

![Panel del CRM en dos empresas ficticias, cada una con sus propios clientes](https://alvaroalfonso.github.io/images/proyectos/crm-multi-tenant.webp)

La demo no pide contraseña. Entra a Andina Muebles, cierra sesión y entra a Caribe Logística: es el mismo sistema, con clientes distintos. Todos los datos son ficticios.

## Cómo se separan los datos

1. Al iniciar sesión, la API firma un token JWT que incluye el `tenantId` de la empresa.
2. En las rutas protegidas, la empresa se toma de ese token, nunca de lo que envía el navegador.
3. Cada consulta de negocio filtra por empresa:

```sql
SELECT id, nit_rut, razon_social
FROM empresa_cliente
WHERE tenant_id = $1
```

4. La base de datos lo refuerza con claves foráneas compuestas: un negocio no puede apuntar al cliente de otra empresa.

```sql
FOREIGN KEY (tenant_id, cliente_id) REFERENCES empresa_cliente (tenant_id, id)
```

## Arquitectura

El backend es una sola aplicación dividida en siete módulos, con arquitectura hexagonal:

```
backend/src/modules/<módulo>/
  domain/           Entidades e interfaces (puertos)
  application/      Casos de uso
  infrastructure/   Controladores HTTP y repositorios de PostgreSQL (adaptadores)
```

Los casos de uso reciben sus repositorios por constructor (la excepción es el registro de empresas, que maneja su propia transacción), y todo se conecta en `backend/src/app.ts`. La misma aplicación corre como servidor local y como función de Netlify, sin cambiar los módulos.

| Módulo | Qué hace | Rutas |
|---|---|---|
| `auth` | Inicio de sesión, registro de empresas y de miembros del equipo | `POST /api/auth/login`, `/register-tenant`, `/members` |
| `tenant` | Datos de la empresa activa | `GET /api/tenant/mi-empresa` |
| `customer` | Crear, consultar, editar y eliminar clientes | `/api/customers` |
| `deal` | Negocios y cambio de etapa | `/api/deals` |
| `activity` | Historial de interacciones por negocio | `/api/activities` |
| `task` | Tareas y cambio de estado | `/api/tasks` |
| `dashboard` | Valor por etapa, avance de tareas y actividades | `/api/dashboard` |

## Tecnologías

- **Backend:** Node.js, TypeScript, Fastify, JWT, bcrypt
- **Base de datos:** PostgreSQL
- **Frontend:** Angular 21, PrimeNG, Tailwind CSS
- **Despliegue:** Netlify

## Seguridad

- Contraseñas guardadas con bcrypt y sesiones de dos horas.
- Consultas con parámetros, sin concatenar datos del usuario.
- Solo un administrador puede registrar miembros en su empresa y consultar las métricas.
- El registro de una empresa y su administrador es una transacción: se guardan los dos o ninguno.
- Cabeceras HTTP con Helmet y, en la demo, límite de 60 peticiones por minuto.

## Pruebas

Siete pruebas de la API se ejecutan contra un PostgreSQL real e intentan cruzar datos entre dos empresas: leer, editar y borrar clientes ajenos, o crear negocios, actividades y tareas sobre registros de otra. GitHub Actions las repite en cada cambio.

```bash
cd backend
npm test
```

## Ejecutar en local

Necesitas Node.js 22 y PostgreSQL con una base de datos vacía.

1. Copia `backend/.env.example` como `backend/.env` y completa `DATABASE_URL` y `JWT_SECRET`.
2. Crea las tablas e inicia la API en `http://localhost:3000`:

```bash
cd backend
npm ci
npm run db:setup
npm run dev
```

3. En otra terminal, inicia la interfaz en `http://localhost:4200`:

```bash
cd frontend
npm ci
npm start
```

4. Crea tu empresa en `http://localhost:4200/register-tenant`.

## Demo en Netlify

`netlify.toml` contiene la configuración. Solo hay que definir `DATABASE_URL` y `JWT_SECRET` como variables de entorno.

El modo demo desactiva el registro de empresas. Lo que agregan los visitantes se borra después de 30 minutos, la siguiente vez que alguien entra. Usa una base de datos exclusiva para la demo.

## Estado actual

La interfaz cubre el acceso, el registro de empresas y la gestión de clientes. Negocios, actividades, tareas y métricas ya funcionan en la API, pero aún no tienen pantalla.

Próximos pasos:

- Pantallas para negocios, tareas y métricas.
- Relacionar cada actividad con la persona que la registró, para que la métrica por asesor sea exacta.

## Autor

Álvaro Alfonso, desarrollador Full Stack y diseñador UX/UI.
[Portafolio](https://alvaroalfonso.github.io/) | [LinkedIn](https://www.linkedin.com/in/alvaroalfonso3/) | [alvaroalfonsodev@gmail.com](mailto:alvaroalfonsodev@gmail.com)
