// Datos ficticios de la demostración. Los nombres y NIT son inventados.
export const PLAN_ID = 'a0000000-0000-4000-8000-000000000001';

interface EmpresaDemo {
  clave: string;
  nombre: string;
  nit: string;
  tenantId: string;
  usuarioId: string;
  usuario: string;
  clientes: { id: string; nit: string; nombre: string }[];
}

export const EMPRESAS_DEMO: EmpresaDemo[] = [
  {
    clave: 'andina',
    nombre: 'Andina Muebles',
    nit: '000000001-0',
    tenantId: 'b0000000-0000-4000-8000-000000000001',
    usuarioId: 'c0000000-0000-4000-8000-000000000001',
    usuario: 'Asesora de Andina',
    clientes: [
      { id: 'd0000000-0000-4000-8000-000000000001', nit: '000000101-1', nombre: 'Hotel Mirador Ficticio' },
      { id: 'd0000000-0000-4000-8000-000000000002', nit: '000000102-2', nombre: 'Oficinas La Colina Demo' },
      { id: 'd0000000-0000-4000-8000-000000000003', nit: '000000103-3', nombre: 'Restaurante Ejemplo Central' },
    ],
  },
  {
    clave: 'caribe',
    nombre: 'Caribe Logística',
    nit: '000000002-0',
    tenantId: 'b0000000-0000-4000-8000-000000000002',
    usuarioId: 'c0000000-0000-4000-8000-000000000002',
    usuario: 'Asesor de Caribe',
    clientes: [
      { id: 'd0000000-0000-4000-8000-000000000011', nit: '000000201-1', nombre: 'Exportadora Marea Demo' },
      { id: 'd0000000-0000-4000-8000-000000000012', nit: '000000202-2', nombre: 'Ferretería Puerto Ejemplo' },
    ],
  },
];
