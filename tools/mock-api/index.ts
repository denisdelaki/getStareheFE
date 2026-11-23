import type { TenantId } from '@org/shared-tenant';
import { MARA_SEED_DATA, STAREHE_SEED_DATA, TenantDataStore } from './mock-database';
import {
  PLATFORM_KPIS_SEED,
  PLATFORM_PLANS_SEED,
  PLATFORM_SUPPORT_CONVERSATIONS_SEED,
  PLATFORM_TENANTS_SEED,
} from './platform-database';
import type {
  AdminBrandConfig,
  BookingRecord,
  KitchenOrderRecord,
  MenuItemRecord,
  OnboardingDraftRecord,
  PlatformOverviewKpis,
  PlatformPlanRecord,
  PlatformTenantRecord,
  RoomInventoryItem,
  ServiceItem,
  SupportConversationRecord,
  TenantLifecycleStatus,
  TransactionRecord,
} from '@org/shared-types';

export class MockApiService {
  private static instance: MockApiService | null = null;
  private readonly stores = new Map<TenantId, TenantDataStore>();

  private constructor() {
    this.reset();
  }

  static getInstance(): MockApiService {
    if (!MockApiService.instance) {
      MockApiService.instance = new MockApiService();
    }
    return MockApiService.instance;
  }

  reset(): void {
    this.stores.set('tenant-starehe' as TenantId, JSON.parse(JSON.stringify(STAREHE_SEED_DATA)));
    this.stores.set('tenant-mara' as TenantId, JSON.parse(JSON.stringify(MARA_SEED_DATA)));
  }

  private getStore(tenantId: TenantId): TenantDataStore {
    const store = this.stores.get(tenantId);
    if (!store) {
      throw new Error(`Tenant not found: ${tenantId}`);
    }
    return store;
  }

  // Overview
  getOverview(tenantId: TenantId) {
    const store = this.getStore(tenantId);
    return {
      kpis: store.kpis,
      revenueWeek: store.revenueWeek,
      happeningNow: store.happeningNow,
      todayArrivals: store.todayArrivals,
    };
  }

  // Services
  getServices(tenantId: TenantId): ServiceItem[] {
    return this.getStore(tenantId).services;
  }

  getServiceById(tenantId: TenantId, id: string): ServiceItem {
    const service = this.getStore(tenantId).services.find((s) => s.id === id);
    if (!service) {
      throw new Error(`Service not found (404) for tenant ${tenantId}`);
    }
    return service;
  }

  createService(tenantId: TenantId, item: Omit<ServiceItem, 'id' | 'tenantId'>): ServiceItem {
    const store = this.getStore(tenantId);
    const newService: ServiceItem = {
      ...item,
      id: `srv_${Date.now()}`,
      tenantId,
    };
    store.services.unshift(newService);
    return newService;
  }

  publishService(tenantId: TenantId, id: string): ServiceItem {
    const service = this.getServiceById(tenantId, id);
    service.status = 'published';
    service.visibility = 'Active';
    return service;
  }

  // Rooms
  getRooms(tenantId: TenantId): RoomInventoryItem[] {
    return this.getStore(tenantId).rooms;
  }

  updateRoomStatus(tenantId: TenantId, roomNumber: string, status: RoomInventoryItem['status']): RoomInventoryItem {
    const room = this.getStore(tenantId).rooms.find((r) => r.roomNumber === roomNumber);
    if (!room) {
      throw new Error(`Room ${roomNumber} not found (404) for tenant ${tenantId}`);
    }
    room.status = status;
    return room;
  }

  // Bookings
  getBookings(tenantId: TenantId): BookingRecord[] {
    return this.getStore(tenantId).bookings;
  }

  getTimeline(tenantId: TenantId) {
    return this.getStore(tenantId).timeline;
  }

  checkInBooking(tenantId: TenantId, id: string): BookingRecord {
    const store = this.getStore(tenantId);
    const booking = store.bookings.find((b) => b.id === id);
    if (!booking) {
      throw new Error(`Booking ${id} not found (404) for tenant ${tenantId}`);
    }
    booking.status = 'checked_in';

    // Mark room as Occupied
    const room = store.rooms.find((r) => r.roomNumber === booking.roomNumber);
    if (room) {
      room.status = 'Occupied';
    }

    // Add to Happening Now
    store.happeningNow.unshift({
      id: `act_${Date.now()}`,
      title: 'Check-in completed',
      subtitle: `${booking.guestName} · ${booking.roomTitle}`,
      timeAgo: 'Just now',
    });

    return booking;
  }

  // Kitchen Orders
  getKitchenOrders(tenantId: TenantId): KitchenOrderRecord[] {
    return this.getStore(tenantId).kitchenOrders;
  }

  updateKitchenOrderStatus(tenantId: TenantId, id: string, status: KitchenOrderRecord['status']): KitchenOrderRecord {
    const order = this.getStore(tenantId).kitchenOrders.find((o) => o.id === id);
    if (!order) {
      throw new Error(`Kitchen order ${id} not found (404) for tenant ${tenantId}`);
    }
    order.status = status;
    return order;
  }

  // Menu
  getMenuItems(tenantId: TenantId): MenuItemRecord[] {
    return this.getStore(tenantId).menuItems;
  }

  getIngredients(tenantId: TenantId) {
    return this.getStore(tenantId).ingredients;
  }

  // Payments
  getTransactions(tenantId: TenantId): TransactionRecord[] {
    return this.getStore(tenantId).transactions;
  }

  approveRefund(tenantId: TenantId, id: string, reason: string): TransactionRecord {
    const tx = this.getStore(tenantId).transactions.find((t) => t.id === id);
    if (!tx) {
      throw new Error(`Transaction ${id} not found (404) for tenant ${tenantId}`);
    }
    tx.status = 'Refunded';
    return tx;
  }

  // Guests
  getGuests(tenantId: TenantId) {
    return this.getStore(tenantId).guests;
  }

  // Suppliers & Inventory
  getSuppliers(tenantId: TenantId) {
    return this.getStore(tenantId).suppliers;
  }

  getInventory(tenantId: TenantId) {
    return this.getStore(tenantId).inventory;
  }

  // Staff & Shifts
  getStaffShifts(tenantId: TenantId) {
    return this.getStore(tenantId).staffShifts;
  }

  getStaffRoster(tenantId: TenantId) {
    return this.getStore(tenantId).staffRoster;
  }

  // Reports
  getReports(tenantId: TenantId) {
    return this.getStore(tenantId).reports;
  }

  // Brand Settings
  getBrandSettings(tenantId: TenantId): AdminBrandConfig {
    return this.getStore(tenantId).brand;
  }

  updateBrandSettings(tenantId: TenantId, updates: Partial<AdminBrandConfig>): AdminBrandConfig {
    const brand = this.getStore(tenantId).brand;
    Object.assign(brand, updates);
    return brand;
  }

  // ==========================================
  // PLATFORM CONTROL PLANE ENDPOINTS
  // ==========================================

  private platformTenants: PlatformTenantRecord[] = JSON.parse(JSON.stringify(PLATFORM_TENANTS_SEED));
  private platformKpis: PlatformOverviewKpis = JSON.parse(JSON.stringify(PLATFORM_KPIS_SEED));
  private readonly onboardingDrafts = new Map<string, OnboardingDraftRecord>();

  getPlatformOverview(): PlatformOverviewKpis {
    return this.platformKpis;
  }

  getPlatformTenants(filter?: {
    query?: string;
    status?: string;
    plan?: string;
    country?: string;
  }): PlatformTenantRecord[] {
    let list = [...this.platformTenants];

    if (filter?.query) {
      const q = filter.query.toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.subdomain.toLowerCase().includes(q) ||
          t.country.toLowerCase().includes(q),
      );
    }

    if (filter?.status && filter.status !== 'all') {
      list = list.filter((t) => t.status === filter.status);
    }

    if (filter?.plan && filter.plan !== 'all') {
      list = list.filter((t) => t.plan.toLowerCase() === filter.plan?.toLowerCase());
    }

    if (filter?.country && filter.country !== 'all') {
      list = list.filter((t) => t.country.toLowerCase() === filter.country?.toLowerCase());
    }

    return list;
  }

  getPlatformTenantById(id: string): PlatformTenantRecord | undefined {
    return this.platformTenants.find((t) => t.id === id);
  }

  updateTenantStatus(
    id: string,
    status: TenantLifecycleStatus,
    _reason: string,
  ): PlatformTenantRecord {
    const tenant = this.platformTenants.find((t) => t.id === id);
    if (!tenant) {
      throw new Error(`Tenant with ID ${id} not found`);
    }
    tenant.status = status;
    return tenant;
  }

  updateTenantPlan(
    id: string,
    plan: 'Starter' | 'Growth' | 'Luxury',
    _reason: string,
  ): PlatformTenantRecord {
    const tenant = this.platformTenants.find((t) => t.id === id);
    if (!tenant) {
      throw new Error(`Tenant with ID ${id} not found`);
    }
    tenant.plan = plan;
    const priceMap = {
      Starter: 'Starter · KES 18k/mo',
      Growth: 'Growth · KES 38k/mo',
      Luxury: 'Luxury · KES 65k/mo',
    };
    tenant.planPriceDisplay = priceMap[plan];
    return tenant;
  }

  updateTenantFeatures(
    id: string,
    features: string[],
    _reason: string,
  ): PlatformTenantRecord {
    const tenant = this.platformTenants.find((t) => t.id === id);
    if (!tenant) {
      throw new Error(`Tenant with ID ${id} not found`);
    }
    tenant.features = features;
    tenant.featuresDisplay = features.join(' · ');
    return tenant;
  }

  getSupportConversations(): SupportConversationRecord[] {
    return PLATFORM_SUPPORT_CONVERSATIONS_SEED;
  }

  addSupportMessage(convId: string, text: string, senderName = 'Grace Mwangi (Platform Support)'): SupportConversationRecord | null {
    const conv = PLATFORM_SUPPORT_CONVERSATIONS_SEED.find((c) => c.id === convId);
    if (!conv) return null;
    if (!conv.messages) conv.messages = [];
    conv.messages.push({
      id: `msg_${Date.now()}`,
      senderName,
      senderRole: 'platform_operator',
      message: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    conv.lastMessage = text;
    conv.updatedAt = 'Just now';
    return conv;
  }

  getPlatformPlans(): PlatformPlanRecord[] {
    return PLATFORM_PLANS_SEED;
  }

  getOnboardingDraft(id: string): OnboardingDraftRecord | null {
    return this.onboardingDrafts.get(id) ?? null;
  }

  saveOnboardingDraft(draft: Partial<OnboardingDraftRecord>): OnboardingDraftRecord {
    const draftId = draft.id || `draft_${Date.now()}`;
    const existing = this.onboardingDrafts.get(draftId) || {
      id: draftId,
      step: 1,
      hotelName: '',
      propertyType: 'Boutique hotel',
      country: 'Kenya',
      numberOfRooms: 12,
      isDiningOnly: false,
      ownerEmail: '',
      subdomain: '',
      updatedAt: new Date().toISOString(),
    };

    const updated: OnboardingDraftRecord = {
      ...existing,
      ...draft,
      id: draftId,
      isDiningOnly:
        draft.propertyType === 'Restaurant & Bar' ||
        draft.propertyType === 'Cafe / Bistro' ||
        draft.propertyType === 'Fine dining' ||
        draft.numberOfRooms === 0,
      numberOfRooms:
        draft.propertyType === 'Restaurant & Bar' ||
        draft.propertyType === 'Cafe / Bistro' ||
        draft.propertyType === 'Fine dining'
          ? 0
          : draft.numberOfRooms ?? existing.numberOfRooms,
      updatedAt: new Date().toISOString(),
    };

    this.onboardingDrafts.set(draftId, updated);
    return updated;
  }

  checkSubdomainAvailability(subdomain: string): { available: boolean; reason?: string } {
    const clean = subdomain.trim().toLowerCase().replace('.getstarehe.com', '');
    const reserved = [
      'www',
      'api',
      'admin',
      'app',
      'platform',
      'mail',
      'support',
      'static',
      'cdn',
      'auth',
      'billing',
      'dev',
      'staging',
      'status',
      'portal',
    ];

    if (clean.length < 3) {
      return { available: false, reason: 'Must be at least 3 characters long' };
    }
    if (clean.length > 63) {
      return { available: false, reason: 'Exceeds maximum 63 characters' };
    }
    if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(clean)) {
      return { available: false, reason: 'Letters, numbers, and hyphens only (no leading/trailing hyphen)' };
    }
    if (reserved.includes(clean)) {
      return { available: false, reason: `"${clean}" is a reserved system keyword` };
    }

    const taken = this.platformTenants.some(
      (t) => t.subdomain.split('.')[0].toLowerCase() === clean,
    );
    if (taken) {
      return { available: false, reason: `"${clean}.getstarehe.com" is already taken` };
    }

    return { available: true };
  }

  provisionTenantFromOnboarding(draftId: string): PlatformTenantRecord {
    const draft = this.onboardingDrafts.get(draftId);
    if (!draft) {
      throw new Error(`Draft ${draftId} not found`);
    }

    const newTenant: PlatformTenantRecord = {
      id: `tenant-${draft.subdomain.split('.')[0]}`,
      name: draft.hotelName,
      subdomain: draft.subdomain.endsWith('.getstarehe.com')
        ? draft.subdomain
        : `${draft.subdomain}.getstarehe.com`,
      country: draft.country,
      propertyType: draft.propertyType,
      isDiningOnly: draft.isDiningOnly,
      roomsCount: draft.isDiningOnly ? 0 : draft.numberOfRooms,
      plan: draft.plan || 'Starter',
      planPriceDisplay: `${draft.plan || 'Starter'} · ${draft.plan === 'Luxury' ? 'KES 65k/mo' : draft.plan === 'Growth' ? 'KES 38k/mo' : 'KES 18k/mo'}`,
      usageDisplay: draft.isDiningOnly
        ? 'Dining only · 0 dining orders'
        : `${draft.numberOfRooms} rooms · 0 bookings`,
      featuresDisplay: draft.features?.join(' · ') || (draft.isDiningOnly ? 'Dining · Menu' : 'Bookings'),
      features: draft.features || (draft.isDiningOnly ? ['Dining', 'Menu'] : ['Bookings']),
      status: 'active',
      bookingsCount: 0,
      diningOrdersCount: 0,
      ownerEmail: draft.ownerEmail,
      createdAt: new Date().toISOString(),
    };

    this.platformTenants.unshift(newTenant);
    this.platformKpis.activeTenants += 1;
    this.platformKpis.totalHotels += 1;
    this.onboardingDrafts.delete(draftId);

    return newTenant;
  }
}

export const mockBackend = MockApiService.getInstance();
