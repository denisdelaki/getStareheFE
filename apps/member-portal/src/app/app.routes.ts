import { Route } from '@angular/router';
import { authGuard, guestGuard, tenantMatchGuard } from '@org/shared-auth';
import { inject } from '@angular/core';
import { CapabilityService, tenantRouteSyncGuard } from '@org/shared-tenant';
import { MemberLayout } from './layouts/member-layout/member-layout';
import { MinimalLayout } from './layouts/minimal-layout/minimal-layout';

const experienceRoute: Route = {
  path: 'experiences',
  canMatch: [() => inject(CapabilityService).has('experiences')],
  loadComponent: () => import('@org/member-feature-bookings').then(m => m.MemberExperiences),
};

const memberTenantRoutes: Route[] = [
  {
    path: '',
    component: MemberLayout,
    canActivate: [authGuard, tenantMatchGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@org/member-feature-dashboard').then(
            (m) => m.MemberFeatureDashboard,
          ),
      },
      {
        path: 'overview',
        redirectTo: '',
        pathMatch: 'full',
      },
      {
        path: 'bookings',
        loadComponent: () =>
          import('@org/member-feature-bookings').then(
            (m) => m.MemberFeatureBookings,
          ),
      },
      { ...experienceRoute, path: 'experiences/:experienceId' },
      experienceRoute,
      {
        path: 'orders',
        loadComponent: () =>
          import('@org/member-feature-orders').then(
            (m) => m.MemberFeatureOrders,
          ),
      },
      {
        path: 'loyalty',
        loadComponent: () =>
          import('@org/member-feature-loyalty').then(
            (m) => m.MemberFeatureLoyalty,
          ),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('@org/member-feature-profile').then(
            (m) => m.MemberFeatureProfile,
          ),
      },
      {
        path: 'payments',
        loadComponent: () =>
          import('@org/member-feature-payments').then(
            (m) => m.MemberFeaturePayments,
          ),
      },
      {
        path: 'favorites',
        loadComponent: () =>
          import('@org/member-feature-favorites').then(
            (m) => m.MemberFeatureFavorites,
          ),
      },
      {
        path: 'support',
        loadComponent: () =>
          import('@org/member-feature-support').then(
            (m) => m.MemberFeatureSupport,
          ),
      },
    ],
  },
  {
    path: '',
    component: MinimalLayout,
    children: [
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('@org/member-feature-auth').then(
            (m) => m.MemberLoginComponent,
          ),
      },
      {
        path: 'join',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('@org/member-feature-auth').then(
            (m) => m.MemberJoinComponent,
          ),
      },
      {
        path: 'register',
        redirectTo: 'join',
        pathMatch: 'full',
      },
      {
        path: 'forgot-password',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('@org/member-feature-auth').then(
            (m) => m.MemberForgotPasswordComponent,
          ),
      },
      {
        path: 'reset-password',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('@org/member-feature-auth').then(
            (m) => m.MemberResetPasswordComponent,
          ),
      },
      {
        path: 'verify',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('@org/member-feature-auth').then(
            (m) => m.MemberVerifyComponent,
          ),
      },
      {
        path: 'mfa',
        loadComponent: () =>
          import('@org/member-feature-auth').then(
            (m) => m.MemberMfaComponent,
          ),
      },
      {
        path: 'auth/callback',
        loadComponent: () =>
          import('@org/member-feature-auth').then(
            (m) => m.MemberSocialCallbackComponent,
          ),
      },
      {
        path: 'auth/login',
        redirectTo: 'login',
        pathMatch: 'full',
      },
    ],
  },
];

export const appRoutes: Route[] = [
  {
    path: 't/:tenantId',
    canActivate: [tenantRouteSyncGuard],
    children: [
      ...memberTenantRoutes,
      { path: '**', redirectTo: '' },
    ],
  },
  ...memberTenantRoutes,
  { path: '**', redirectTo: '' },
];
