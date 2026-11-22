export type TenantId = string & { readonly __brand: unique symbol };

export function toTenantId(id: string): TenantId {
  return id as TenantId;
}

export interface TenantBranding {
  wordmarkText: string;
  logoUrl?: string;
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

export interface TenantPaymentMethods {
  card: boolean;
  mpesa: boolean;
}

export interface TenantConfig {
  tenantId: TenantId;
  slug: string;
  name: string;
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
  locale: string;
  currency: string;
  customDomain?: string;
  theme: TenantTheme;
  features: TenantFeatureFlags;
}
