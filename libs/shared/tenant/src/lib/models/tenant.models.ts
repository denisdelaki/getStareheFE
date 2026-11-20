export interface TenantTheme {
  brandPrimary: string;
  brandSecondary: string;
  surface: string;
  foreground: string;
}

export interface TenantFeatureFlags {
  [featureName: string]: boolean;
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
