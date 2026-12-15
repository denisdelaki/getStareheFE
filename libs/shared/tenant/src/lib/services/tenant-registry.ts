import { TenantConfig, toTenantId } from '../models/tenant.models';

export const TENANT_STAREHE: TenantConfig = {
  tenantId: toTenantId('tenant-starehe'),
  slug: 'starehe',
  name: 'Starehe House',
  branding: {
    wordmarkText: 'starehe',
   // authImageUrl: '/assets/images/auth/login-hero-suite.webp',
    heroImageUrl: '/assets/images/auth/hero-coastal-sanctuary.jpg',
    programName: 'CIRCLE',
    secondaryHeaderLabel: 'YOUR PERSONAL RETREAT',
    colorTokens: {
      '--color-brand-primary': '#1c1917',
      '--color-gold': '#d4af37',
      '--color-surface': '#ffffff',
      '--color-page': '#faf8f5',
      '--color-ink': '#1a1917',
      '--color-muted': '#78716c',
      '--color-border': '#e7e5e4',
    },
    fontFamilies: {
      '--font-serif': 'Playfair Display, serif',
      '--font-sans': 'Plus Jakarta Sans, sans-serif',
    },
    faviconUrl: '/favicon.ico',
  },
  locale: 'en-KE',
  timezone: 'Africa/Nairobi',
  currency: 'KES',
  loyalty: {
    programName: 'Starehe Circle',
    tiers: [
      { id: 'member', name: 'Member', minPoints: 0 },
      { id: 'silver', name: 'Silver', minPoints: 3000 },
      { id: 'gold', name: 'Gold', minPoints: 6000 },
      { id: 'platinum', name: 'Platinum', minPoints: 10000 },
    ],
  },
  urls: {
    publicSite: 'https://starehehouse.com',
    support: 'mailto:concierge@starehehouse.com',
  },
  features: {
    loyalty: true,
    orders: true,
    concierge: true,
    favorites: true,
    savedComparisons: true,
  },
  paymentMethods: {
    card: true,
    mpesa: true,
  },
};

export const TENANT_MARA: TenantConfig = {
  tenantId: toTenantId('tenant-mara'),
  slug: 'mara',
  name: 'Mara Haven',
  branding: {
    wordmarkText: 'mara haven',
    programName: 'CLUB',
    secondaryHeaderLabel: 'YOUR SAVANNA SANCTUARY',
    colorTokens: {
      '--color-brand-primary': '#2d3b2f',
      '--color-gold': '#c49b38',
      '--color-surface': '#ffffff',
      '--color-page': '#f7f6f2',
      '--color-ink': '#1c241e',
      '--color-muted': '#6b7280',
      '--color-border': '#e5e7eb',
    },
    fontFamilies: {
      '--font-serif': 'Cinzel, serif',
      '--font-sans': 'Inter, sans-serif',
    },
    faviconUrl: '/favicon.ico',
  },
  locale: 'en-US',
  timezone: 'Africa/Nairobi',
  currency: 'USD',
  loyalty: {
    programName: 'Mara Club',
    tiers: [
      { id: 'explorer', name: 'Explorer', minPoints: 0 },
      { id: 'safari', name: 'Safari Member', minPoints: 4000 },
      { id: 'pioneer', name: 'Pioneer', minPoints: 10000 },
    ],
  },
  urls: {
    publicSite: 'https://marahaven.com',
    support: 'mailto:safari@marahaven.com',
  },
  features: {
    loyalty: true,
    orders: false, // Orders feature flag disabled for Mara Haven to test feature hiding
    concierge: true,
    favorites: true,
    savedComparisons: false,
  },
  paymentMethods: {
    card: true,
    mpesa: false,
  },
};

export const TENANT_SWAHILI_GRILL: TenantConfig = {
  tenantId: toTenantId('tenant-swahili-grill'),
  slug: 'swahili-grill',
  name: 'Swahili Ocean Grill',
  businessType: 'restaurant',
  capabilities: {
    lodging: false,
    dining: true,
    tableReservations: true,
    qrTableOrdering: true,
    posQuickBilling: true,
    happyHourOffers: true,
    splitBill: true,
    printerRouting: true,
    experiences: true,
    loyalty: true,
    crm: true,
    aiConcierge: true,
  },
  fulfillment: {
    dineIn: true,
    takeaway: true,
    delivery: true,
    roomService: false,
  },
  branding: {
    wordmarkText: 'swahili grill',
    programName: 'DINER’S TABLE',
    secondaryHeaderLabel: 'OCEANFRONT SEAFOOD & GRILL',
    colorTokens: {
      '--color-brand-primary': '#1c1917',
      '--color-gold': '#d4af37',
      '--color-surface': '#ffffff',
      '--color-page': '#faf8f5',
      '--color-ink': '#1a1917',
      '--color-muted': '#78716c',
      '--color-border': '#e7e5e4',
    },
    fontFamilies: {
      '--font-serif': 'Playfair Display, serif',
      '--font-sans': 'Plus Jakarta Sans, sans-serif',
    },
    faviconUrl: '/favicon.ico',
  },
  locale: 'en-KE',
  timezone: 'Africa/Nairobi',
  currency: 'KES',
  loyalty: {
    programName: 'Swahili Table Club',
    tiers: [
      { id: 'regular', name: 'Regular Diner', minPoints: 0 },
      { id: 'patron', name: 'Patron', minPoints: 1500 },
      { id: 'gourmet', name: 'Gourmet Circle', minPoints: 4000 },
    ],
  },
  urls: {
    publicSite: 'https://swahilioceangrill.com',
    support: 'mailto:manager@swahilioceangrill.com',
  },
  features: {
    loyalty: true,
    orders: true,
    concierge: true,
    favorites: true,
    savedComparisons: false,
  },
  paymentMethods: {
    card: true,
    mpesa: true,
  },
};

export const REGISTERED_TENANTS: readonly TenantConfig[] = [
  TENANT_STAREHE,
  TENANT_MARA,
  TENANT_SWAHILI_GRILL,
];
