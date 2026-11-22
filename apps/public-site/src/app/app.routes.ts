import { Route } from '@angular/router';
import { MinimalLayout } from './layouts/minimal-layout/minimal-layout';
import { PublicLayout } from './layouts/public-layout/public-layout';

export const appRoutes: Route[] = [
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
        loadComponent: () =>
          import('@org/catalog-feature-browse').then(
            (m) => m.CatalogFeatureBrowse
          ),
      },
      {
        path: 'search',
        loadComponent: () =>
          import('@org/catalog-feature-search').then(
            (m) => m.CatalogFeatureSearch
          ),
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
        path: 'booking',
        loadComponent: () =>
          import('@org/booking-feature-wizard').then(
            (m) => m.BookingFeatureWizard
          ),
      },
      {
        path: 'checkout',
        loadComponent: () =>
          import('@org/payments-feature-checkout').then(
            (m) => m.PaymentsFeatureCheckout
          ),
      },

    ],
  },
  {
    path: 'minimal',
    component: MinimalLayout,
    children: [
      {
        path: 'booking-confirmation',
        loadComponent: () =>
          import('@org/booking-feature-confirmation').then(
            (m) => m.BookingFeatureConfirmation
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
