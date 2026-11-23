import type { TenantId } from '@org/shared-tenant';
import { MARA_SEED_DATA, STAREHE_SEED_DATA, TenantDataStore } from './mock-database';
import type {
  AdminBrandConfig,
  BookingRecord,
  KitchenOrderRecord,
  MenuItemRecord,
  RoomInventoryItem,
  ServiceItem,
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
}

export const mockBackend = MockApiService.getInstance();
