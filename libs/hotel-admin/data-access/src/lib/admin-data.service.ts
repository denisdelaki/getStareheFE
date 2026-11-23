import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService } from '@org/shared-auth';
import { TenantResolutionService, type TenantId } from '@org/shared-tenant';
import { mockBackend } from '@org/mock-api';
import type {
  AdminBrandConfig,
  BillSplitBreakdown,
  BookingRecord,
  ComboOffer,
  EndOfDayReport,
  GuestCrmProfile,
  HappyHourOffer,
  InventoryDepletionRecord,
  InventoryStockRecord,
  KitchenOrderRecord,
  MenuItemRecord,
  PosReceiptRecord,
  RoomInventoryItem,
  ServerSalesBreakdown,
  ServiceItem,
  StaffRosterEmployee,
  SupplierRecord,
  TableRecord,
  TableReservationRecord,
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
  private readonly _rooms = signal<RoomInventoryItem[]>(this.safeGetRooms());
  private readonly _bookings = signal<BookingRecord[]>(this.safeGetBookings());
  private readonly _timeline = signal(this.safeGetTimeline());
  private readonly _tables = signal<TableRecord[]>(mockBackend.getTables(this.tenantId()));
  private readonly _tableReservations = signal<TableReservationRecord[]>(mockBackend.getReservations(this.tenantId()));
  private readonly _kitchenOrders = signal<KitchenOrderRecord[]>(mockBackend.getKitchenOrders(this.tenantId()));
  private readonly _menuItems = signal<MenuItemRecord[]>(mockBackend.getMenuItems(this.tenantId()));
  private readonly _happyHourOffers = signal<HappyHourOffer[]>(mockBackend.getHappyHourOffers(this.tenantId()));
  private readonly _comboOffers = signal<ComboOffer[]>(mockBackend.getComboOffers(this.tenantId()));
  private readonly _ingredients = signal(mockBackend.getIngredients(this.tenantId()));
  private readonly _transactions = signal<TransactionRecord[]>(mockBackend.getTransactions(this.tenantId()));
  private readonly _guests = signal<GuestCrmProfile[]>(mockBackend.getGuests(this.tenantId()));
  private readonly _suppliers = signal<SupplierRecord[]>(mockBackend.getSuppliers(this.tenantId()));
  private readonly _inventory = signal<InventoryStockRecord[]>(mockBackend.getInventory(this.tenantId()));
  private readonly _staffShifts = signal(mockBackend.getStaffShifts(this.tenantId()));
  private readonly _staffRoster = signal<StaffRosterEmployee[]>(mockBackend.getStaffRoster(this.tenantId()));
  private readonly _reports = signal(mockBackend.getReports(this.tenantId()));
  private readonly _endOfDayReport = signal<EndOfDayReport>(mockBackend.getEndOfDayReport(this.tenantId()));
  private readonly _serverSales = signal<ServerSalesBreakdown[]>(mockBackend.getServerSales(this.tenantId()));
  private readonly _inventoryDepletions = signal<InventoryDepletionRecord[]>(mockBackend.getInventoryDepletions(this.tenantId()));
  private readonly _brandConfig = signal<AdminBrandConfig>(mockBackend.getBrandSettings(this.tenantId()));

  // Public readonly accessors
  readonly overview = this._overview.asReadonly();
  readonly services = this._services.asReadonly();
  readonly rooms = this._rooms.asReadonly();
  readonly bookings = this._bookings.asReadonly();
  readonly timeline = this._timeline.asReadonly();
  readonly tables = this._tables.asReadonly();
  readonly tableReservations = this._tableReservations.asReadonly();
  readonly kitchenOrders = this._kitchenOrders.asReadonly();
  readonly menuItems = this._menuItems.asReadonly();
  readonly happyHourOffers = this._happyHourOffers.asReadonly();
  readonly comboOffers = this._comboOffers.asReadonly();
  readonly ingredients = this._ingredients.asReadonly();
  readonly transactions = this._transactions.asReadonly();
  readonly guests = this._guests.asReadonly();
  readonly suppliers = this._suppliers.asReadonly();
  readonly inventory = this._inventory.asReadonly();
  readonly staffShifts = this._staffShifts.asReadonly();
  readonly staffRoster = this._staffRoster.asReadonly();
  readonly reports = this._reports.asReadonly();
  readonly endOfDayReport = this._endOfDayReport.asReadonly();
  readonly serverSales = this._serverSales.asReadonly();
  readonly inventoryDepletions = this._inventoryDepletions.asReadonly();
  readonly brandConfig = this._brandConfig.asReadonly();

  private safeGetRooms(): RoomInventoryItem[] {
    try {
      return mockBackend.getRooms(this.tenantId());
    } catch {
      return [];
    }
  }

  private safeGetBookings(): BookingRecord[] {
    try {
      return mockBackend.getBookings(this.tenantId());
    } catch {
      return [];
    }
  }

  private safeGetTimeline(): any[] {
    try {
      return mockBackend.getTimeline(this.tenantId());
    } catch {
      return [];
    }
  }

  refreshAll(): void {
    const tid = this.tenantId();
    this._overview.set(mockBackend.getOverview(tid));
    this._services.set(mockBackend.getServices(tid));
    this._rooms.set(this.safeGetRooms());
    this._bookings.set(this.safeGetBookings());
    this._timeline.set(this.safeGetTimeline());
    this._tables.set(mockBackend.getTables(tid));
    this._tableReservations.set(mockBackend.getReservations(tid));
    this._kitchenOrders.set(mockBackend.getKitchenOrders(tid));
    this._menuItems.set(mockBackend.getMenuItems(tid));
    this._happyHourOffers.set(mockBackend.getHappyHourOffers(tid));
    this._comboOffers.set(mockBackend.getComboOffers(tid));
    this._ingredients.set(mockBackend.getIngredients(tid));
    this._transactions.set(mockBackend.getTransactions(tid));
    this._guests.set(mockBackend.getGuests(tid));
    this._suppliers.set(mockBackend.getSuppliers(tid));
    this._inventory.set(mockBackend.getInventory(tid));
    this._staffShifts.set(mockBackend.getStaffShifts(tid));
    this._staffRoster.set(mockBackend.getStaffRoster(tid));
    this._reports.set(mockBackend.getReports(tid));
    this._endOfDayReport.set(mockBackend.getEndOfDayReport(tid));
    this._serverSales.set(mockBackend.getServerSales(tid));
    this._inventoryDepletions.set(mockBackend.getInventoryDepletions(tid));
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
    this._rooms.set(this.safeGetRooms());
    return res;
  }

  createRoom(item: RoomInventoryItem): RoomInventoryItem {
    const res = mockBackend.createRoom(this.tenantId(), item);
    this._rooms.set(this.safeGetRooms());
    return res;
  }

  createManualBooking(booking: Omit<BookingRecord, 'id' | 'tenantId'>): BookingRecord {
    const res = mockBackend.createBooking(this.tenantId(), booking);
    this._bookings.set(this.safeGetBookings());
    this._timeline.set(this.safeGetTimeline());
    return res;
  }

  createMenuItem(item: Omit<MenuItemRecord, 'id' | 'tenantId'>): MenuItemRecord {
    const res = mockBackend.createMenuItem(this.tenantId(), item);
    this._menuItems.set(mockBackend.getMenuItems(this.tenantId()));
    return res;
  }

  createPurchaseOrder(po: { supplierId: string; description?: string; category?: string; amount?: number; expectedDelivery?: string }) {
    const res = mockBackend.createPurchaseOrder(this.tenantId(), po);
    this._suppliers.set(mockBackend.getSuppliers(this.tenantId()));
    return res;
  }

  createGuest(guest: Omit<GuestCrmProfile, 'id' | 'tenantId'>): GuestCrmProfile {
    const res = mockBackend.createGuest(this.tenantId(), guest);
    this._guests.set(mockBackend.getGuests(this.tenantId()));
    return res;
  }

  checkInBooking(id: string): BookingRecord {
    const res = mockBackend.checkInBooking(this.tenantId(), id);
    this._bookings.set(this.safeGetBookings());
    this._rooms.set(this.safeGetRooms());
    this._overview.set(mockBackend.getOverview(this.tenantId()));
    return res;
  }

  updateKitchenOrderStatus(id: string, status: KitchenOrderRecord['status']): KitchenOrderRecord {
    const res = mockBackend.updateKitchenOrderStatus(this.tenantId(), id, status);
    this._kitchenOrders.set(mockBackend.getKitchenOrders(this.tenantId()));
    return res;
  }

  createKitchenOrder(order: KitchenOrderRecord): KitchenOrderRecord {
    const current = this._kitchenOrders();
    this._kitchenOrders.set([order, ...current]);
    return order;
  }

  // Table Management
  updateTableStatus(tableId: string, status: TableRecord['status']): TableRecord {
    const res = mockBackend.updateTableStatus(this.tenantId(), tableId, status);
    this._tables.set(mockBackend.getTables(this.tenantId()));
    return res;
  }

  createReservation(res: Omit<TableReservationRecord, 'id' | 'tenantId'>): TableReservationRecord {
    const created = mockBackend.createReservation(this.tenantId(), res);
    this._tableReservations.set(mockBackend.getReservations(this.tenantId()));
    return created;
  }

  // POS Billing, Receipts, and Printer Routing
  createOrPrintReceipt(orderId: string, destinations?: ('kitchen' | 'bar' | 'receipt_printer')[]): PosReceiptRecord {
    const receipt = mockBackend.createOrPrintReceipt(this.tenantId(), orderId, destinations);
    this._kitchenOrders.set(mockBackend.getKitchenOrders(this.tenantId()));
    return receipt;
  }

  splitBill(orderId: string, breakdown: BillSplitBreakdown): BillSplitBreakdown {
    const split = mockBackend.splitBill(this.tenantId(), orderId, breakdown);
    this._kitchenOrders.set(mockBackend.getKitchenOrders(this.tenantId()));
    return split;
  }

  createHappyHourOffer(offer: Omit<HappyHourOffer, 'id' | 'tenantId'>): HappyHourOffer {
    const created = mockBackend.createHappyHourOffer(this.tenantId(), offer);
    this._happyHourOffers.set(mockBackend.getHappyHourOffers(this.tenantId()));
    return created;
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
