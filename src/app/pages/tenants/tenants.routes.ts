import { Routes } from '@angular/router';

export const tenantRoutes: Routes = [
  {
    path: '',
    title: 'Tenants',
    loadComponent: () =>
      import('./tenant-list/tenant-list.component').then((m) => m.TenantListComponent)
  },
  {
    path: 'register',
    title: 'Register Tenant',
    loadComponent: () =>
      import('./tenant-register/tenant-register.component').then(
        (m) => m.TenantRegisterComponent
      )
  },
  {
    path: ':id',
    title: 'Tenant Detail',
    loadComponent: () =>
      import('./tenant-detail/tenant-detail.component').then((m) => m.TenantDetailComponent)
  },
  {
    path: ':id/config',
    title: 'Tenant Configuration',
    loadComponent: () =>
      import('./tenant-config/tenant-config.component').then((m) => m.TenantConfigComponent)
  }
];
