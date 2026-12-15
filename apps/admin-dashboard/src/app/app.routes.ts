import { Route } from '@angular/router';
import {
  AuthChangePasswordComponent,
  AuthLoginComponent,
  authGuard,
  passwordChangeCompletedGuard,
  permissionGuard,
  roleGuard,
} from '@org/shared-auth';
import { tenantRouteSyncGuard } from '@org/shared-tenant';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { MinimalLayout } from './layouts/minimal-layout/minimal-layout';

const adminTenantRoutes: Route[] = [
  {
    path: '',
    component: AdminLayout,
    canActivate: [authGuard, passwordChangeCompletedGuard, roleGuard],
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
        path: 'services',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('@org/hotel-admin-feature-services').then(
                (m) => m.HotelAdminFeatureServices,
              ),
          },
          {
            path: 'new',
            loadComponent: () =>
              import('@org/hotel-admin-feature-services').then(
                (m) => m.HotelAdminFeatureServices,
              ),
          },
          {
            path: 'published',
            loadComponent: () =>
              import('@org/hotel-admin-feature-services').then(
                (m) => m.HotelAdminFeatureServices,
              ),
          },
        ],
      },
      {
        path: 'rooms',
        loadComponent: () =>
          import('@org/hotel-admin-feature-rooms').then(
            (m) => m.HotelAdminFeatureRooms,
          ),
      },
      {
        path: 'bookings',
        loadComponent: () =>
          import('@org/hotel-admin-feature-reservations').then(
            (m) => m.HotelAdminFeatureReservations,
          ),
      },
      {
        path: 'reservations',
        redirectTo: 'bookings',
        pathMatch: 'full',
      },
      {
        path: 'kitchen',
        loadComponent: () =>
          import('@org/hotel-admin-feature-kitchen').then(
            (m) => m.HotelAdminFeatureKitchen,
          ),
      },
      {
        path: 'menu',
        loadComponent: () =>
          import('@org/hotel-admin-feature-menu').then(
            (m) => m.HotelAdminFeatureMenu,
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
        path: 'payments',
        loadComponent: () =>
          import('@org/hotel-admin-feature-payments').then(
            (m) => m.HotelAdminFeaturePayments,
          ),
      },
      {
        path: 'guests',
        loadComponent: () =>
          import('@org/hotel-admin-feature-guests').then(
            (m) => m.HotelAdminFeatureGuests,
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
        children: [
          {
            path: '',
            loadComponent: () =>
              import('@org/hotel-admin-feature-settings').then(
                (m) => m.HotelAdminFeatureSettings,
              ),
          },
          {
            path: 'brand',
            loadComponent: () =>
              import('@org/hotel-admin-feature-settings').then(
                (m) => m.HotelAdminFeatureSettings,
              ),
          },
        ],
      },
    ],
  },
  {
    path: 'login',
    redirectTo: 'auth/login',
    pathMatch: 'full',
  },
  {
    path: 'auth',
    component: MinimalLayout,
    children: [
      {
        path: 'login',
        component: AuthLoginComponent,
        data: { audience: 'admin' },
      },
      {
        path: 'change-password',
        canActivate: [authGuard],
        component: AuthChangePasswordComponent,
      },
    ],
  },
  {
    path: 'minimal',
    component: MinimalLayout,
    children: [],
  },
];

export const appRoutes: Route[] = [
  {
    path: 't/:tenantId',
    canActivate: [tenantRouteSyncGuard],
    children: [
      ...adminTenantRoutes,
      { path: '**', redirectTo: '' },
    ],
  },
  ...adminTenantRoutes,
  { path: '**', redirectTo: '' },
];
