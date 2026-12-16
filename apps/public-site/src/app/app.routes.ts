import { inject } from '@angular/core';
import { Route } from '@angular/router';
import { ConciergePageComponent } from '@org/chatbot-feature-widget';
import { TenantConfigService, tenantRouteSyncGuard } from '@org/shared-tenant';
import { environment } from '../environments/environment';
import { MinimalLayout } from './layouts/minimal-layout/minimal-layout';
import { PublicLayout } from './layouts/public-layout/public-layout';

const publicTenantRoutes: Route[] = [
  {
    path: '',
    component: PublicLayout,
    children: [
      {
        path: '',
        title: 'Starehe House · Diani | Boutique Coastal Sanctuary, Kenya',
        loadComponent: () =>
          import('./pages/home/home-page.component').then(
            (m) => m.HomePageComponent
          ),
      },
      {
        path: 'stay',
        title: 'Rooms & suites · Starehe House',
        loadComponent: () =>
          import('@org/catalog-feature-browse').then(
            (m) => m.CatalogFeatureBrowse
          ),
      },
      {
        path: 'search',
        redirectTo: 'stay',
        pathMatch: 'full',
      },
      {
        path: 'stay/compare',
        redirectTo: 'compare',
        pathMatch: 'full',
      },
      {
        path: 'stay/:slug',
        loadComponent: () =>
          import('@org/catalog-feature-details').then(
            (m) => m.CatalogFeatureDetails
          ),
      },
      {
        path: 'hotels/:hotelId',
        loadComponent: () =>
          import('@org/catalog-feature-details').then(
            (m) => m.CatalogFeatureDetails
          ),
      },
      {
        path: 'compare',
        loadComponent: () =>
          import('@org/catalog-feature-compare').then(
            (m) => m.CatalogFeatureCompare
          ),
      },
      {
        path: 'experiences',
        title: 'Experiences & services · Starehe House',
        loadComponent: () =>
          import('@org/experiences-feature-list').then(
            (m) => m.ExperiencesFeatureList
          ),
      },
      {
        path: 'experiences/:slug',
        loadComponent: () =>
          import('@org/experiences-feature-details').then(
            (m) => m.ExperiencesFeatureDetails
          ),
      },
      {
        path: 'dine',
        title: 'Dining · A taste of here · Starehe House',
        loadComponent: () =>
          import('@org/dining-feature-menu').then((m) => m.DiningFeatureMenu),
      },
      {
        path: 'order',
        title: 'Your dining order · Starehe House',
        loadComponent: () =>
          import('@org/dining-feature-cart').then((m) => m.DiningFeatureCart),
      },
      {
        path: 'booking',
        loadComponent: () =>
          import('@org/booking-feature-wizard').then(
            (m) => m.BookingFeatureWizard
          ),
      },
      {
        path: 'member',
        canActivate: [
          () => {
            const tenantConfig = inject(TenantConfigService);
            const memberBase =
              tenantConfig.getTenant().urls.memberPortal || environment.memberPortalUrl;
            if (typeof window !== 'undefined') {
              window.location.href = `${memberBase.replace(/\/$/, '')}/login`;
            }
            return false;
          },
        ],
        children: [],
      },
    ],
  },
  {
    path: '',
    component: MinimalLayout,
    children: [
      {
        path: 'booking/:reference/confirmed',
        title: 'Booking confirmed · Starehe House',
        loadComponent: () =>
          import('@org/booking-feature-confirmation').then(
            (m) => m.BookingFeatureConfirmation
          ),
      },
      {
        path: 'order/:orderId/payment',
        title: 'Pay for your order · Starehe House',
        loadComponent: () =>
          import('@org/payments-feature-checkout').then(
            (m) => m.PaymentsFeatureCheckout
          ),
      },
      {
        path: 'order/:orderId/tracking',
        title: 'Order tracking · Starehe House',
        loadComponent: () =>
          import('@org/dining-feature-order-tracking').then(
            (m) => m.DiningFeatureOrderTracking
          ),
      },
      {
        // Not lazy: the chatbot lib is already in the main bundle via the layouts.
        path: 'concierge',
        title: 'Your Starehe concierge',
        component: ConciergePageComponent,
      },
    ],
  },
];

export const appRoutes: Route[] = [
  {
    path: 't/:tenantId',
    canActivate: [tenantRouteSyncGuard],
    children: [
      ...publicTenantRoutes,
      { path: '**', redirectTo: '' },
    ],
  },
  {
    path: '',
    canActivate: [tenantRouteSyncGuard],
    children: [
      ...publicTenantRoutes,
    ],
  },
  { path: '**', redirectTo: '' },
];
