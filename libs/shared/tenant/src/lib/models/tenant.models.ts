export type TenantId = string & { readonly __brand: unique symbol };

export function toTenantId(id: string): TenantId {
  return id as TenantId;
}

export interface TenantBranding {
  wordmarkText: string;
  logoUrl?: string;
  authImageUrl?: string;
  heroImageUrl?: string;
  programName: string;
  secondaryHeaderLabel?: string;
  colorTokens: Record<string, string>;
  fontFamilies: Record<string, string>;
  faviconUrl: string;
}

export interface TenantLoyaltyTier {
  id: string;
  name: string;
  minPoints: number;
}

export interface TenantLoyaltyConfig {
  programName: string;
  tiers: readonly TenantLoyaltyTier[];
}

export interface TenantUrls {
  publicSite: string;
  memberPortal?: string;
  adminDashboard?: string;
  support: string;
}

export interface TenantFeatureFlags {
  loyalty: boolean;
  orders: boolean;
  concierge: boolean;
  favorites: boolean;
  savedComparisons: boolean;
  [key: string]: boolean;
}

export type TenantBusinessType = 'hotel' | 'restaurant' | 'cafe' | 'bar';

export interface TenantCapabilities {
  lodging: boolean;
  dining: boolean;
  tableReservations: boolean;
  qrTableOrdering: boolean;
  posQuickBilling: boolean;
  happyHourOffers: boolean;
  splitBill: boolean;
  printerRouting: boolean;
  experiences: boolean;
  loyalty: boolean;
  crm: boolean;
  aiConcierge: boolean;
}

export interface TenantFulfillment {
  dineIn: boolean;
  takeaway: boolean;
  delivery: boolean;
  roomService: boolean;
}

export interface TenantPaymentMethods {
  card: boolean;
  mpesa: boolean;
  cash?: boolean;
}

export interface TenantConfig {
  tenantId: TenantId;
  slug: string;
  name: string;
  businessType?: TenantBusinessType;
  capabilities?: TenantCapabilities;
  fulfillment?: TenantFulfillment;
  branding: TenantBranding;
  locale: string;
  timezone: string;
  currency: string;
  loyalty: TenantLoyaltyConfig;
  urls: TenantUrls;
  features: TenantFeatureFlags;
  paymentMethods: TenantPaymentMethods;
}

export interface TenantTheme {
  brandPrimary: string;
  brandSecondary: string;
  surface: string;
  foreground: string;
}

export interface TenantContext {
  tenantId: string;
  slug: string;
  displayName: string;
  businessType?: TenantBusinessType;
  capabilities?: TenantCapabilities;
  fulfillment?: TenantFulfillment;
  locale: string;
  currency: string;
  customDomain?: string;
  theme: TenantTheme;
  features: TenantFeatureFlags;
}
