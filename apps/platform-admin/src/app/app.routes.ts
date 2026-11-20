import { Route } from '@angular/router';
import { authGuard, permissionGuard, roleGuard } from '@org/shared-auth';
import { MinimalLayout } from './layouts/minimal-layout/minimal-layout';
import { PlatformLayout } from './layouts/platform-layout/platform-layout';

export const appRoutes: Route[] = [
  {
    path: '',
    component: PlatformLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['platform-admin'] },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@org/platform-admin-feature-tenants').then(
            (m) => m.PlatformAdminFeatureTenants,
          ),
      },
      {
        path: 'subscriptions',
        loadComponent: () =>
          import('@org/platform-admin-feature-subscriptions').then(
            (m) => m.PlatformAdminFeatureSubscriptions,
          ),
      },
      {
        path: 'billing',
        loadComponent: () =>
          import('@org/platform-admin-feature-billing').then(
            (m) => m.PlatformAdminFeatureBilling,
          ),
      },
      {
        path: 'plans',
        loadComponent: () =>
          import('@org/platform-admin-feature-plans').then(
            (m) => m.PlatformAdminFeaturePlans,
          ),
      },
      {
        path: 'analytics',
        canActivate: [permissionGuard],
        data: { permissions: ['analytics:read'] },
        loadComponent: () =>
          import('@org/platform-admin-feature-analytics').then(
            (m) => m.PlatformAdminFeatureAnalytics,
          ),
      },
      {
        path: 'system-settings',
        loadComponent: () =>
          import('@org/platform-admin-feature-system-settings').then(
            (m) => m.PlatformAdminFeatureSystemSettings,
          ),
      },
    ],
  },
  { path: 'minimal', component: MinimalLayout, children: [] },
  { path: '**', redirectTo: '' },
];
