import { Route } from '@angular/router';
import {
  AuthLoginComponent,
  platformAuthGuard,
  platformPermissionGuard,
  platformRoleGuard,
} from '@org/shared-auth';
import { MinimalLayout } from './layouts/minimal-layout/minimal-layout';
import { PlatformLayout } from './layouts/platform-layout/platform-layout';

export const appRoutes: Route[] = [
  {
    path: '',
    component: PlatformLayout,
    canActivate: [platformAuthGuard, platformRoleGuard],
    data: { roles: ['platform_owner', 'platform_billing', 'platform_support'] },
    children: [
      {
        path: '',
        title: 'Platform · Tenants | Starehe',
        loadComponent: () =>
          import('@org/platform-admin-feature-tenants').then(
            (m) => m.PlatformAdminFeatureTenants,
          ),
      },
      {
        path: 'onboarding',
        title: 'Platform · Onboard Property | Starehe',
        loadComponent: () =>
          import('@org/platform-admin-feature-onboarding').then(
            (m) => m.PlatformAdminFeatureOnboarding,
          ),
      },
      {
        path: 'subscriptions',
        title: 'Platform · Subscriptions | Starehe',
        loadComponent: () =>
          import('@org/platform-admin-feature-subscriptions').then(
            (m) => m.PlatformAdminFeatureSubscriptions,
          ),
      },
      {
        path: 'billing',
        title: 'Platform · Billing | Starehe',
        loadComponent: () =>
          import('@org/platform-admin-feature-billing').then(
            (m) => m.PlatformAdminFeatureBilling,
          ),
      },
      {
        path: 'plans',
        title: 'Platform · Plans | Starehe',
        loadComponent: () =>
          import('@org/platform-admin-feature-plans').then(
            (m) => m.PlatformAdminFeaturePlans,
          ),
      },
      {
        path: 'analytics',
        title: 'Platform · Usage Metrics | Starehe',
        canActivate: [platformPermissionGuard],
        data: { permissions: ['usage:read'] },
        loadComponent: () =>
          import('@org/platform-admin-feature-analytics').then(
            (m) => m.PlatformAdminFeatureAnalytics,
          ),
      },
      {
        path: 'system-settings',
        title: 'Platform · System Settings | Starehe',
        loadComponent: () =>
          import('@org/platform-admin-feature-system-settings').then(
            (m) => m.PlatformAdminFeatureSystemSettings,
          ),
      },
      {
        path: 'features',
        title: 'Platform · Feature Controls | Starehe',
        loadComponent: () =>
          import('@org/platform-admin-feature-system-settings').then(
            (m) => m.PlatformAdminFeatureSystemSettings,
          ),
      },
      {
        path: 'support',
        title: 'Platform · Support Inbox | Starehe',
        loadComponent: () =>
          import('@org/platform-admin-feature-support').then(
            (m) => m.PlatformAdminFeatureSupport,
          ),
      },
    ],
  },
  {
    path: 'auth',
    component: MinimalLayout,
    children: [
      {
        path: 'login',
        title: 'Sign In · Platform Control Plane | Starehe',
        component: AuthLoginComponent,
        data: { audience: 'platform' },
      },
    ],
  },
  { path: 'minimal', component: MinimalLayout, children: [] },
  { path: '**', redirectTo: '' },
];
