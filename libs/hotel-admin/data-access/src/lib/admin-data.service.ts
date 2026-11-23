import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService } from '@org/shared-auth';
import { TenantResolutionService, type TenantId } from '@org/shared-tenant';
import { mockBackend } from '@org/mock-api';
import type {
  AdminBrandConfig,
  BookingRecord,
  GuestCrmProfile,
  InventoryStockRecord,
  KitchenOrderRecord,
  MenuItemRecord,
  RoomInventoryItem,
  ServiceItem,
  StaffRosterEmployee,
  SupplierRecord,
  TransactionRecord,
} from '@org/shared-types';

@Injectable({
  providedIn: 'root',
})
export class AdminDataService {
  private readonly authService = inject(AuthService, { optional: true });
  private readonly tenantResolution = inject(TenantResolutionService, { optional: true });

  // Current active tenant
  readonly tenantId = computed<TenantId>(() => {
    const authTid = this.authService?.currentUser()?.tenantId as TenantId;
    if (authTid) return authTid;
    const resolved = this.tenantResolution?.resolveTenant()?.tenantId;
    return (resolved as TenantId) || ('tenant-starehe' as TenantId);
  });

  // State signals
  private readonly _overview = signal(mockBackend.getOverview(this.tenantId()));
  private readonly _services = signal<ServiceItem[]>(mockBackend.getServices(this.tenantId()));
  private readonly _rooms = signal<RoomInventoryItem[]>(mockBackend.getRooms(this.tenantId()));
  private readonly _bookings = signal<BookingRecord[]>(mockBackend.getBookings(this.tenantId()));
  private readonly _timeline = signal(mockBackend.getTimeline(this.tenantId()));
  private readonly _kitchenOrders = signal<KitchenOrderRecord[]>(mockBackend.getKitchenOrders(this.tenantId()));
  private readonly _menuItems = signal<MenuItemRecord[]>(mockBackend.getMenuItems(this.tenantId()));
  private readonly _ingredients = signal(mockBackend.getIngredients(this.tenantId()));
  private readonly _transactions = signal<TransactionRecord[]>(mockBackend.getTransactions(this.tenantId()));
  private readonly _guests = signal<GuestCrmProfile[]>(mockBackend.getGuests(this.tenantId()));
  private readonly _suppliers = signal<SupplierRecord[]>(mockBackend.getSuppliers(this.tenantId()));
  private readonly _inventory = signal<InventoryStockRecord[]>(mockBackend.getInventory(this.tenantId()));
  private readonly _staffShifts = signal(mockBackend.getStaffShifts(this.tenantId()));
  private readonly _staffRoster = signal<StaffRosterEmployee[]>(mockBackend.getStaffRoster(this.tenantId()));
  private readonly _reports = signal(mockBackend.getReports(this.tenantId()));
  private readonly _brandConfig = signal<AdminBrandConfig>(mockBackend.getBrandSettings(this.tenantId()));

  // Public readonly accessors
  readonly overview = this._overview.asReadonly();
  readonly services = this._services.asReadonly();
  readonly rooms = this._rooms.asReadonly();
  readonly bookings = this._bookings.asReadonly();
  readonly timeline = this._timeline.asReadonly();
  readonly kitchenOrders = this._kitchenOrders.asReadonly();
  readonly menuItems = this._menuItems.asReadonly();
  readonly ingredients = this._ingredients.asReadonly();
  readonly transactions = this._transactions.asReadonly();
  readonly guests = this._guests.asReadonly();
  readonly suppliers = this._suppliers.asReadonly();
  readonly inventory = this._inventory.asReadonly();
  readonly staffShifts = this._staffShifts.asReadonly();
  readonly staffRoster = this._staffRoster.asReadonly();
  readonly reports = this._reports.asReadonly();
  readonly brandConfig = this._brandConfig.asReadonly();

  refreshAll(): void {
    const tid = this.tenantId();
    this._overview.set(mockBackend.getOverview(tid));
    this._services.set(mockBackend.getServices(tid));
    this._rooms.set(mockBackend.getRooms(tid));
    this._bookings.set(mockBackend.getBookings(tid));
    this._timeline.set(mockBackend.getTimeline(tid));
    this._kitchenOrders.set(mockBackend.getKitchenOrders(tid));
    this._menuItems.set(mockBackend.getMenuItems(tid));
    this._ingredients.set(mockBackend.getIngredients(tid));
    this._transactions.set(mockBackend.getTransactions(tid));
    this._guests.set(mockBackend.getGuests(tid));
    this._suppliers.set(mockBackend.getSuppliers(tid));
    this._inventory.set(mockBackend.getInventory(tid));
    this._staffShifts.set(mockBackend.getStaffShifts(tid));
    this._staffRoster.set(mockBackend.getStaffRoster(tid));
    this._reports.set(mockBackend.getReports(tid));
    this._brandConfig.set(mockBackend.getBrandSettings(tid));
  }

  // Mutations
  createService(item: Omit<ServiceItem, 'id' | 'tenantId'>): ServiceItem {
    const res = mockBackend.createService(this.tenantId(), item);
    this._services.set(mockBackend.getServices(this.tenantId()));
    return res;
  }

  publishService(id: string): ServiceItem {
    const res = mockBackend.publishService(this.tenantId(), id);
    this._services.set(mockBackend.getServices(this.tenantId()));
    return res;
  }

  updateRoomStatus(roomNumber: string, status: RoomInventoryItem['status']): RoomInventoryItem {
    const res = mockBackend.updateRoomStatus(this.tenantId(), roomNumber, status);
    this._rooms.set(mockBackend.getRooms(this.tenantId()));
    return res;
  }

  checkInBooking(id: string): BookingRecord {
    const res = mockBackend.checkInBooking(this.tenantId(), id);
    this._bookings.set(mockBackend.getBookings(this.tenantId()));
    this._rooms.set(mockBackend.getRooms(this.tenantId()));
    this._overview.set(mockBackend.getOverview(this.tenantId()));
    return res;
  }

  updateKitchenOrderStatus(id: string, status: KitchenOrderRecord['status']): KitchenOrderRecord {
    const res = mockBackend.updateKitchenOrderStatus(this.tenantId(), id, status);
    this._kitchenOrders.set(mockBackend.getKitchenOrders(this.tenantId()));
    return res;
  }

  approveRefund(id: string, reason: string): TransactionRecord {
    const res = mockBackend.approveRefund(this.tenantId(), id, reason);
    this._transactions.set(mockBackend.getTransactions(this.tenantId()));
    return res;
  }

  updateBrandSettings(updates: Partial<AdminBrandConfig>): AdminBrandConfig {
    const res = mockBackend.updateBrandSettings(this.tenantId(), updates);
    this._brandConfig.set(mockBackend.getBrandSettings(this.tenantId()));
    return res;
  }
}
