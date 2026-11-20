import { Route } from '@angular/router';
import { authGuard, permissionGuard, roleGuard } from '@org/shared-auth';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { MinimalLayout } from './layouts/minimal-layout/minimal-layout';

export const appRoutes: Route[] = [
  {
    path: '',
    component: AdminLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['hotel-admin', 'hotel-staff'] },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@org/hotel-admin-feature-dashboard').then(
            (m) => m.HotelAdminFeatureDashboard,
          ),
      },
      {
        path: 'staff',
        canActivate: [permissionGuard],
        data: { permissions: ['staff:read'] },
        loadComponent: () =>
          import('@org/hotel-admin-feature-staff').then(
            (m) => m.HotelAdminFeatureStaff,
          ),
      },
      {
        path: 'suppliers',
        loadComponent: () =>
          import('@org/hotel-admin-feature-suppliers').then(
            (m) => m.HotelAdminFeatureSuppliers,
          ),
      },
      {
        path: 'inventory',
        loadComponent: () =>
          import('@org/hotel-admin-feature-inventory').then(
            (m) => m.HotelAdminFeatureInventory,
          ),
      },
      {
        path: 'rooms',
        loadComponent: () =>
          import('@org/hotel-admin-feature-rooms').then(
            (m) => m.HotelAdminFeatureRooms,
          ),
      },
      {
        path: 'reservations',
        loadComponent: () =>
          import('@org/hotel-admin-feature-reservations').then(
            (m) => m.HotelAdminFeatureReservations,
          ),
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('@org/hotel-admin-feature-reports').then(
            (m) => m.HotelAdminFeatureReports,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('@org/hotel-admin-feature-settings').then(
            (m) => m.HotelAdminFeatureSettings,
          ),
      },
    ],
  },
  {
    path: 'minimal',
    component: MinimalLayout,
    children: [],
  },
  { path: '**', redirectTo: '' },
];
