export type TenantLifecycleStatus =
  | 'active'
  | 'onboarding'
  | 'suspended'
  | 'past_due'
  | 'cancelled'
  | 'draft'
  | 'provisioning';

export type PropertyCategory =
  | 'Boutique hotel'
  | 'Safari lodge'
  | 'Luxury resort'
  | 'Restaurant & Bar'
  | 'Cafe / Bistro'
  | 'Fine dining';

export interface TemporaryCredentials {
  userId: string;
  email: string;
  temporaryPassword: string;
  expiresAt: string;
  mustChangePassword: boolean;
}

export interface PlatformTenantRecord {
  id: string;
  tenantId?: string;
  slug?: string;
  name: string;
  subdomain: string;
  url?: string;
  publicUrl?: string;
  memberUrl?: string;
  adminUrl?: string;
  links?: {
    public: string;
    member: string;
    admin: string;
  };
  adminCredentials?: TemporaryCredentials;
  country: string;
  propertyType: PropertyCategory;
  isDiningOnly: boolean;
  roomsCount: number;
  tablesCount?: number;
  seatingCapacity?: number;
  plan: 'Starter' | 'Growth' | 'Luxury';
  planPriceDisplay: string;
  usageDisplay: string;
  featuresDisplay: string;
  features: string[];
  status: TenantLifecycleStatus;
  bookingsCount: number;
  diningOrdersCount: number;
  ownerEmail: string;
  createdAt: string;
}

export interface PlatformOverviewKpis {
  activeTenants: number;
  onboardingThisWeek: number;
  mrrDisplay: string;
  mrrDelta: string;
  monthlyBookings: string;
  uptimePercent: number;
  totalHotels: number;
  totalCountries: number;
}

export interface OnboardingDraftRecord {
  id: string;
  step: number;
  hotelName: string;
  propertyType: PropertyCategory;
  country: string;
  numberOfRooms: number;
  numberOfTables?: number;
  seatingCapacity?: number;
  isDiningOnly: boolean;
  ownerEmail: string;
  subdomain: string;
  plan?: 'Starter' | 'Growth' | 'Luxury';
  features?: string[];
  brand?: {
    primaryColor?: string;
    accentColor?: string;
    headlineFont?: string;
    bodyFont?: string;
    appearance?: 'Light' | 'Dark' | 'System';
  };
  updatedAt: string;
}

export interface SupportMessageItem {
  id: string;
  senderName: string;
  senderRole: 'tenant_staff' | 'platform_operator';
  message: string;
  timestamp: string;
}

export interface SupportConversationRecord {
  id: string;
  tenantId: string;
  tenantName: string;
  subject: string;
  status: 'Open' | 'Pending' | 'Resolved' | 'open' | 'pending' | 'resolved';
  priority?: 'High' | 'Medium' | 'Low';
  lastActivity?: string;
  lastMessage?: string;
  updatedAt?: string;
  messages?: SupportMessageItem[];
}

export interface PlatformPlanRecord {
  id: 'starter' | 'growth' | 'luxury';
  name: string;
  priceMinorUnits: number;
  priceMonthlyFormatted: string;
  compactMonthlyPrice: string;
  maxRooms: number;
  includedFeatures: string[];
  description: string;
}
