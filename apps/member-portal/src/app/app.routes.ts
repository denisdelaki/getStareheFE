import { Route } from '@angular/router';
import { AuthLoginComponent, authGuard } from '@org/shared-auth';
import { MemberLayout } from './layouts/member-layout/member-layout';
import { MinimalLayout } from './layouts/minimal-layout/minimal-layout';

export const appRoutes: Route[] = [
  {
    path: '',
    component: MemberLayout,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@org/member-feature-dashboard').then(
            (m) => m.MemberFeatureDashboard,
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
        path: 'bookings',
        loadComponent: () =>
          import('@org/member-feature-bookings').then(
            (m) => m.MemberFeatureBookings,
          ),
      },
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
    ],
  },
  {
    path: 'auth',
    component: MinimalLayout,
    children: [
      {
        path: 'login',
        component: AuthLoginComponent,
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
