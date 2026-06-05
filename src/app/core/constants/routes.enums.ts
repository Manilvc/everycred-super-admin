export const ROUTES = {
  ROOT: '/',
  DASHBOARD: '/dashboard',
  TENANTS: '/tenants',
  TENANT_REGISTER: '/tenants/register',
  TENANT_DETAIL: (id: string) => `/tenants/${id}`,
  TENANT_CONFIG: (id: string) => `/tenants/${id}/config`
} as const;
