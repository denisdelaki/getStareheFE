import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  ApiService,
  OpenAPI,
  apiRequest,
  type AdminRoomType,
  type RoomStatusEnum,
} from '@org/shared-api-client';
import { AuthService } from '@org/shared-auth';
import { TenantConfigService, TenantResolutionService, type TenantId } from '@org/shared-tenant';
import type {
  ActivityEvent,
  AdminBrandConfig,
  AdminKpiMetric,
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
  RoomStatus,
  ServerSalesBreakdown,
  ServiceItem,
  StaffRosterEmployee,
  SupplierRecord,
  TableRecord,
  TableReservationRecord,
  TemporaryCredentials,
  TodayArrival,
  TransactionRecord,
} from '@org/shared-types';

export interface AdminOverviewData {
  kpis: AdminKpiMetric[];
  revenueWeek: {
    caption: string;
    bars: { label: string; value: number; active?: boolean }[];
  };
  happeningNow: ActivityEvent[];
  todayArrivals: TodayArrival[];
  occupancyPercent: number;
  activeBookingsCount: number;
  todayArrivalsCount: number;
  kitchenPendingCount: number;
  dailyRevenueTotal: number;
}

function normalizeRoomStatus(status?: string): RoomStatus {
  const s = (status || '').toLowerCase();
  if (s === 'occupied') return 'Occupied';
  if (s === 'cleaning' || s === 'dirty') return 'Cleaning';
  if (s === 'maintenance' || s === 'out_of_service') return 'Maintenance';
  return 'Available';
}

function normalizeTableStatus(status?: string): TableRecord['status'] {
  const s = (status || '').toLowerCase();
  if (s === 'occupied') return 'Occupied';
  if (s === 'reserved') return 'Reserved';
  if (s === 'cleaning') return 'Cleaning';
  return 'Available';
}

function extractList(raw: any): any[] {
  if (Array.isArray(raw)) return raw;
  if (raw && Array.isArray(raw.items)) return raw.items;
  if (raw && Array.isArray(raw.results)) return raw.results;
  return [];
}

function slugifyName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'item';
}

@Injectable({
  providedIn: 'root',
})
export class AdminDataService {
  private readonly authService = inject(AuthService, { optional: true });
  private readonly tenantResolution = inject(TenantResolutionService, { optional: true });

  readonly tenantId = computed<TenantId>(() => {
    const authTid = this.authService?.currentUser()?.tenantId as TenantId;
    if (authTid) return authTid;
    const resolved = this.tenantResolution?.resolveTenant()?.tenantId;
    return (resolved as TenantId) || ('tenant-starehe' as TenantId);
  });

  // State signals — purely initialized without mock data
  private readonly _overview = signal<AdminOverviewData>({
    kpis: [
      { label: 'OCCUPANCY', value: '0%', sublabel: '0 rooms occupied' },
      { label: 'ACTIVE BOOKINGS', value: '0', sublabel: 'Confirmed stays' },
      { label: 'KITCHEN QUEUE', value: '0', sublabel: 'Pending orders' },
      { label: 'BOOKING REVENUE', value: 'KES 0', sublabel: 'Loaded bookings' },
    ],
    revenueWeek: {
      caption: 'RECENT REVENUE / KES 0',
      bars: [],
    },
    happeningNow: [],
    todayArrivals: [],
    occupancyPercent: 0,
    activeBookingsCount: 0,
    todayArrivalsCount: 0,
    kitchenPendingCount: 0,
    dailyRevenueTotal: 0,
  });
  private readonly _services = signal<ServiceItem[]>([]);
  private readonly _rooms = signal<RoomInventoryItem[]>([]);
  private readonly _roomTypes = signal<AdminRoomType[]>([]);
  private readonly _bookings = signal<BookingRecord[]>([]);
  private readonly _timeline = signal<any[]>([]);
  private readonly _tables = signal<TableRecord[]>([]);
  private readonly _tableReservations = signal<TableReservationRecord[]>([]);
  private readonly _kitchenOrders = signal<KitchenOrderRecord[]>([]);
  private readonly _menuItems = signal<MenuItemRecord[]>([]);
  private readonly _menuCategories = signal<{ id: string; name: string; slug: string }[]>([]);
  private readonly _happyHourOffers = signal<HappyHourOffer[]>([]);
  private readonly _comboOffers = signal<ComboOffer[]>([]);
  private readonly _ingredients = signal<any[]>([]);
  private readonly _transactions = signal<TransactionRecord[]>([]);
  private readonly _guests = signal<GuestCrmProfile[]>([]);
  private readonly _suppliers = signal<SupplierRecord[]>([]);
  private readonly _inventory = signal<InventoryStockRecord[]>([]);
  private readonly _staffShifts = signal<any[]>([]);
  private readonly _staffRoster = signal<StaffRosterEmployee[]>([]);
  private readonly _reports = signal<{
    roomRevenue: number;
    revPar: number;
    averageStayNights: number;
    directBookingsPercent: number;
    revenueByWeek: { week: string; amount: number; isCurrent?: boolean }[];
    bookingSources: { source: string; percent: number }[];
  }>({
    roomRevenue: 0,
    revPar: 0,
    averageStayNights: 0,
    directBookingsPercent: 0,
    revenueByWeek: [],
    bookingSources: [],
  });
  private readonly _endOfDayReport = signal<EndOfDayReport>({
    reportDate: new Date().toISOString().slice(0, 10),
    generatedAt: new Date().toISOString(),
    tenantId: '',
    totalRevenue: 0,
    netSales: 0,
    totalTaxes: 0,
    totalTips: 0,
    totalDiscounts: 0,
    coversTotal: 0,
    ordersCount: 0,
    averageSpendPerCover: 0,
    paymentMethodBreakdown: [],
    serverBreakdown: [],
    categorySales: [],
    cashDrawer: {
      openingFloat: 0,
      cashSales: 0,
      cashPaidOut: 0,
      expectedInDrawer: 0,
    },
  });
  private readonly _serverSales = signal<ServerSalesBreakdown[]>([]);
  private readonly _inventoryDepletions = signal<InventoryDepletionRecord[]>([]);
  private readonly _brandConfig = signal<AdminBrandConfig>({} as AdminBrandConfig);

  // Public readonly accessors
  readonly overview = this._overview.asReadonly();
  readonly services = this._services.asReadonly();
  readonly rooms = this._rooms.asReadonly();
  readonly roomTypes = this._roomTypes.asReadonly();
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

  private readonly tenantConfigService = inject(TenantConfigService, { optional: true });

  constructor() {
    if (this.authService) {
      effect(() => {
        const activeTenantId = this.tenantConfigService?.tenantId();
        if (this.authService?.isAuthenticated() && (activeTenantId || !this.tenantConfigService)) {
          this.loadFromApi().catch(() => {});
        }
      });
    } else {
      this.loadFromApi().catch(() => {});
    }
  }

  async loadFromApi(): Promise<void> {
    try {
      const [
        roomsRes,
        bookingsRes,
        timelineRes,
        tablesRes,
        kitchenRes,
        itemsRes,
        resvRes,
        servRes,
        tenantCfgRes,
        menuCatsRes,
        roomTypesRes,
        staffRes,
      ] = await Promise.allSettled([
        ApiService.apiV1AdminRoomsList(),
        ApiService.apiV1AdminBookingsList(),
        ApiService.apiV1AdminBookingsTimelineList(),
        ApiService.apiV1AdminTablesList(),
        ApiService.apiV1AdminKitchenOrdersList(),
        ApiService.apiV1AdminMenuItemsList(),
        ApiService.apiV1AdminReservationsList(),
        ApiService.apiV1AdminServicesList(),
        ApiService.apiV1PublicTenantConfigRetrieve(),
        ApiService.apiV1PublicDiningMenuList(),
        ApiService.apiV1AdminRoomsTypesList(),
        apiRequest<any>(OpenAPI, {
          method: 'GET',
          url: '/api/v1/admin/staff',
        }),
      ]);

      if (staffRes.status === 'fulfilled' && staffRes.value) {
        const staffList = extractList(staffRes.value);
        this._staffRoster.set(staffList.map((e: any) => this.mapApiEmployee(e)));
      }

      if (roomTypesRes.status === 'fulfilled' && roomTypesRes.value) {
        const types = extractList(roomTypesRes.value) as AdminRoomType[];
        this._roomTypes.set(types);
      }

      if (menuCatsRes.status === 'fulfilled' && menuCatsRes.value) {
        const cats = extractList(menuCatsRes.value).map((c: any) => ({
          id: c.id,
          name: c.name || '',
          slug: c.slug || '',
        }));
        if (cats.length > 0) {
          this._menuCategories.set(cats);
        }
      }

      let loadedRooms: RoomInventoryItem[] = [];
      if (roomsRes.status === 'fulfilled' && roomsRes.value) {
        const list = extractList(roomsRes.value);
        loadedRooms = list.map((r: any) => ({
          id: r.id,
          roomNumber: r.roomNumber || r.number || String(r.id),
          type: r.roomType?.name || r.type || '',
          status: normalizeRoomStatus(r.status),
          floor: typeof r.floor === 'number' ? r.floor : parseInt(r.floor, 10) || 1,
          nightlyRate: r.roomType?.basePriceMinor
            ? Math.round(r.roomType.basePriceMinor / 100)
            : Number(r.nightlyRate ?? 0),
          nextArrival: r.nextArrival || '',
          wing: r.wing || '',
          notes: r.notes || '',
        } as RoomInventoryItem));
        this._rooms.set(loadedRooms);
      }

      let loadedBookings: BookingRecord[] = [];
      if (bookingsRes.status === 'fulfilled' && bookingsRes.value) {
        const list = extractList(bookingsRes.value);
        loadedBookings = list.map((b: any) => ({
          id: b.id,
          tenantId: this.tenantId(),
          guestName: b.guestName || '',
          roomTitle: b.roomTitle || b.roomType?.name || '',
          roomNumber: b.roomNumber || b.room?.number || '',
          checkIn: b.checkIn || b.checkInDate || '',
          checkOut: b.checkOut || b.checkOutDate || '',
          nights: Number(b.nights ?? 1),
          adults: Number(b.adults ?? 1),
          amount: b.totalMinor != null ? Math.round(b.totalMinor / 100) : Number(b.amount ?? 0),
          paymentStatus: b.paymentStatus || 'Paid',
          status: (b.status || 'confirmed') as BookingRecord['status'],
          bookingSource: b.source || 'direct',
        }));
        this._bookings.set(loadedBookings);
      }

      if (timelineRes.status === 'fulfilled' && timelineRes.value) {
        this._timeline.set(extractList(timelineRes.value));
      }

      if (tablesRes.status === 'fulfilled' && tablesRes.value) {
        const list = extractList(tablesRes.value);
        const mapped: TableRecord[] = list.map((t: any) => ({
          id: t.id,
          tenantId: this.tenantId(),
          tableNumber: t.tableNumber || t.label || t.number || '',
          label: t.label || t.tableNumber,
          capacity: Number(t.capacity ?? 4),
          section: (t.station || t.section || 'Main Dining') as TableRecord['section'],
          status: normalizeTableStatus(t.status),
          activeOrderId: t.activeOrderId,
          qrToken: t.qrToken || '',
        }));
        this._tables.set(mapped);
      }

      let loadedKitchen: KitchenOrderRecord[] = [];
      if (kitchenRes.status === 'fulfilled' && kitchenRes.value) {
        const list = extractList(kitchenRes.value);
        loadedKitchen = list.map((k: any) => ({
          id: k.id,
          tenantId: this.tenantId(),
          orderNumber: k.sequentialId ? `#${k.sequentialId}` : `#${k.id}`,
          suite: k.roomNumber || (k.tableNumber ? `Table ${k.tableNumber}` : ''),
          tableNumber: k.tableNumber || '',
          fulfillmentType: k.fulfillment,
          relativeTime: k.createdAt ? new Date(k.createdAt).toLocaleTimeString() : '',
          deliveryMode: k.fulfillment || '',
          status: (k.status || 'new') as KitchenOrderRecord['status'],
          items: Array.isArray(k.items)
            ? k.items.map((item: any) => ({
                quantity: Number(item.quantity ?? 1),
                name: item.itemName || item.name || '',
                modifiers: item.modifiers || [],
                station: item.station,
              }))
            : [],
          orderedAt: k.createdAt || '',
        }));
        this._kitchenOrders.set(loadedKitchen);
      }

      if (itemsRes.status === 'fulfilled' && itemsRes.value) {
        const list = extractList(itemsRes.value);
        const mapped: MenuItemRecord[] = list.map((m: any) => ({
          id: m.id,
          tenantId: this.tenantId(),
          name: m.name || '',
          category: m.categoryName || m.category?.name || m.category || '',
          price: m.priceMinor != null ? Math.round(m.priceMinor / 100) : Number(m.price ?? 0),
          stockStatus: m.isAvailable === false ? 'Out of stock' : 'Available',
          dietaryTags: Array.isArray(m.dietaryTags) ? m.dietaryTags : [],
          description: m.description || '',
          imageUrl: m.imageUrl || '',
          station: m.station,
        }));
        this._menuItems.set(mapped);
      }

      if (resvRes.status === 'fulfilled' && resvRes.value) {
        this._tableReservations.set(extractList(resvRes.value));
      }

      if (servRes.status === 'fulfilled' && servRes.value) {
        const list = extractList(servRes.value);
        const mapped: ServiceItem[] = list.map((s: any) => ({
          id: s.id,
          tenantId: this.tenantId(),
          name: s.name || s.title || '',
          category: s.category || '',
          duration: s.duration || '',
          description: s.description || '',
          price:
            s.priceKes != null
              ? Number(s.priceKes)
              : s.basePriceMinor != null
                ? Math.round(s.basePriceMinor / 100)
                : Number(s.price ?? 0),
          priceDisplay: s.priceDisplay || '',
          imageUrl: s.imageUrl || '',
          availability: s.isPublished ? 'Available' : 'Draft',
          visibility: (s.visibility || (s.isPublished ? 'Active' : 'Draft')) as ServiceItem['visibility'],
          status: (s.status || (s.isPublished ? 'published' : 'draft')) as ServiceItem['status'],
        }));
        this._services.set(mapped);
      }

      if (tenantCfgRes.status === 'fulfilled' && tenantCfgRes.value) {
        const cfg = tenantCfgRes.value;
        this._brandConfig.set({
          propertyName: cfg.name,
          wordmarkText: cfg.name,
          domain: cfg.subdomain,
          primaryColor: cfg.branding?.primaryColor || '',
          accentColor: cfg.branding?.accentColor || '',
          appearance: 'Light',
        } as unknown as AdminBrandConfig);
      }

      // Compute overview stats solely from real API data
      const occupiedRooms = loadedRooms.filter((r) => r.status === 'Occupied').length;
      const totalRooms = loadedRooms.length;
      const occupancyPercent = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;
      const pendingKitchen = loadedKitchen.filter((k) => k.status !== 'delivered').length;
      const totalRev = loadedBookings.reduce((sum, b) => sum + (b.amount || 0), 0);
      const todayIso = new Date().toISOString().slice(0, 10);
      const activeBookingsCount = loadedBookings.filter((b) => b.status === 'confirmed').length;
      const todayArrivalsCount = loadedBookings.filter((b) => b.checkIn === todayIso).length;

      const todayArrivals: TodayArrival[] = loadedBookings.slice(0, 10).map((b) => ({
        guest: b.guestName,
        room: b.roomNumber || b.roomTitle,
        arrival: b.checkIn,
        amount: b.amount || 0,
        status:
          b.status === 'checked_in'
            ? 'Checked in'
            : b.status === 'confirmed'
              ? 'Confirmed'
              : 'Pending',
      }));

      const happeningNow: ActivityEvent[] = loadedKitchen.slice(0, 5).map((k) => ({
        id: k.id,
        title: `Order ${k.orderNumber} · ${k.status}`,
        subtitle: `${k.suite || k.deliveryMode} · ${k.items.length} item${k.items.length === 1 ? '' : 's'}`,
        timestamp: k.orderedAt || '',
        timeAgo: k.relativeTime || '',
      }));

      this._overview.set({
        kpis: [
          {
            label: 'OCCUPANCY',
            value: `${occupancyPercent}%`,
            sublabel: `${occupiedRooms} of ${totalRooms} rooms occupied`,
          },
          {
            label: 'ACTIVE BOOKINGS',
            value: String(activeBookingsCount),
            sublabel: `${todayArrivalsCount} arriving today`,
          },
          {
            label: 'KITCHEN QUEUE',
            value: String(pendingKitchen),
            sublabel: 'Active orders',
          },
          {
            label: 'BOOKING REVENUE',
            value: `KES ${totalRev.toLocaleString()}`,
            sublabel: `${loadedBookings.length} total bookings`,
          },
        ],
        revenueWeek: {
          caption: `TOTAL LOADED / KES ${totalRev.toLocaleString()}`,
          bars: loadedBookings.slice(0, 7).map((b) => ({
            label: b.checkIn ? b.checkIn.slice(5) : b.roomNumber || 'Stay',
            value: b.amount || 0,
            active: b.checkIn === todayIso,
          })),
        },
        happeningNow,
        todayArrivals,
        occupancyPercent,
        activeBookingsCount,
        todayArrivalsCount,
        kitchenPendingCount: pendingKitchen,
        dailyRevenueTotal: totalRev,
      });
    } catch {
      // Keep current state on network error
    }
  }

  refreshAll(): void {
    this.loadFromApi().catch(() => {});
  }

  // Mutations backed by API endpoints
  createService(item: Omit<ServiceItem, 'id' | 'tenantId'>): ServiceItem {
    const created: ServiceItem = {
      id: `srv-${Date.now()}`,
      tenantId: this.tenantId(),
      ...item,
    };
    this._services.update((prev) => [created, ...prev]);
    const uniqueSlug = `${slugifyName(item.name)}-${Date.now().toString(36)}`;
    ApiService.apiV1AdminServicesCreate({
      name: item.name,
      slug: uniqueSlug,
      category: item.category || 'Experiences',
      duration: item.duration || '',
      priceKes: Math.round(item.price || 0),
      basePriceMinor: Math.round((item.price || 0) * 100),
      currency: 'KES',
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      status: item.status === 'published' ? 'published' : 'draft',
      isPublished: item.status === 'published',
    })
      .then(() => this.refreshAll())
      .catch(() => {});
    return created;
  }

  publishService(id: string): ServiceItem {
    let updated: ServiceItem | undefined;
    this._services.update((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          updated = { ...s, status: 'published', visibility: 'Active' };
          return updated;
        }
        return s;
      })
    );
    ApiService.apiV1AdminServicesPublishCreate(id)
      .then(() => this.refreshAll())
      .catch(() => {});
    return (
      updated ?? {
        id,
        tenantId: this.tenantId(),
        name: '',
        category: '',
        price: 0,
        availability: 'Available',
        visibility: 'Active',
        status: 'published',
      }
    );
  }

  updateRoomStatus(roomNumber: string, status: RoomInventoryItem['status']): void {
    this._rooms.update((rooms) =>
      rooms.map((r) => (r.roomNumber === roomNumber ? { ...r, status } : r))
    );
    ApiService.apiV1AdminRoomsStatusPartialUpdate(roomNumber, { status: status.toLowerCase() as any })
      .then(() => this.refreshAll())
      .catch(() => {});
  }

  createRoom(item: RoomInventoryItem & { roomTypeId?: string; notes?: string }): void {
    const submit = async () => {
      let roomTypes = this._roomTypes();
      if (roomTypes.length === 0) {
        try {
          const fetched = await ApiService.apiV1AdminRoomsTypesList();
          roomTypes = extractList(fetched) as AdminRoomType[];
          if (roomTypes.length > 0) {
            this._roomTypes.set(roomTypes);
          }
        } catch {
          // Ignore and continue with any explicitly provided roomTypeId
        }
      }

      const targetType = (item.type || '').trim().toLowerCase();
      const matchedType =
        roomTypes.find((rt) => rt.id === item.roomTypeId) ??
        roomTypes.find(
          (rt) =>
            rt.id === item.type ||
            rt.name.toLowerCase() === targetType ||
            rt.slug.toLowerCase() === targetType
        ) ??
        roomTypes[0];

      const roomTypeId = item.roomTypeId || matchedType?.id;
      if (!roomTypeId) {
        return;
      }

      await ApiService.apiV1AdminRoomsCreate({
        roomTypeId,
        roomNumber: item.roomNumber,
        floor: String(item.floor ?? 1),
        status: item.status.toLowerCase() as RoomStatusEnum,
        notes: item.notes || item.wing || '',
      });
      await this.loadFromApi();
    };

    submit().catch(() => {});
  }

  createManualBooking(booking: Omit<BookingRecord, 'id' | 'tenantId'>): BookingRecord {
    const created: BookingRecord = {
      id: `bkg-${Date.now()}`,
      tenantId: this.tenantId(),
      ...booking,
    };
    this._bookings.update((prev) => [created, ...prev]);
    return created;
  }

  createMenuItem(item: Omit<MenuItemRecord, 'id' | 'tenantId'>): void {
    const submit = async () => {
      let categories = this._menuCategories();
      if (categories.length === 0) {
        try {
          const fetched = await ApiService.apiV1PublicDiningMenuList();
          categories = extractList(fetched).map((c: any) => ({
            id: c.id,
            name: c.name || '',
            slug: c.slug || '',
          }));
          if (categories.length > 0) {
            this._menuCategories.set(categories);
          }
        } catch {
          // Ignore and fall back below
        }
      }

      const targetCategory = (item.category || '').trim().toLowerCase();
      const matchedCategory = categories.find(
        (c) =>
          c.id === item.category ||
          c.name.toLowerCase() === targetCategory ||
          c.slug.toLowerCase() === targetCategory
      );

      const baseSlug = slugifyName(item.name);
      const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;

      const payload: Record<string, any> = {
        name: item.name,
        slug: uniqueSlug,
        description: item.description || '',
        priceMinor: Math.round(item.price * 100),
        currency: 'KES',
        station: (item.station || 'kitchen') as 'kitchen' | 'bar' | 'grill' | 'pastry',
        dietaryTags: item.dietaryTags || [],
        allergens: [],
        imageUrl: item.imageUrl || '',
        isAvailable: item.stockStatus !== 'Out of stock',
      };

      if (matchedCategory?.id) {
        payload['categoryId'] = matchedCategory.id;
      } else if (item.category) {
        payload['category'] = item.category;
      }

      await ApiService.apiV1AdminMenuItemsCreate(payload as any);
      this.refreshAll();
    };

    submit().catch(() => {});
  }

  createPurchaseOrder(_po: { supplierId: string; description?: string; category?: string; amount?: number; expectedDelivery?: string }): void {
    // Purchase order backend API not yet defined in OpenAPI schema
  }

  createGuest(guest: Omit<GuestCrmProfile, 'id' | 'tenantId'>): GuestCrmProfile {
    const created: GuestCrmProfile = {
      id: `gst-${Date.now()}`,
      tenantId: this.tenantId(),
      ...guest,
    };
    this._guests.update((prev) => [created, ...prev]);
    return created;
  }

  checkInBooking(id: string): void {
    const bkg = this._bookings().find((b) => b.id === id);
    this._bookings.update((bookings) =>
      bookings.map((b) => (b.id === id ? { ...b, status: 'checked_in' } : b))
    );
    ApiService.apiV1AdminBookingsCheckInCreate(id, { roomId: bkg?.roomNumber || '' })
      .then(() => this.refreshAll())
      .catch(() => {});
  }

  updateKitchenOrderStatus(id: string, status: KitchenOrderRecord['status']): void {
    this._kitchenOrders.update((orders) =>
      orders.map((o) => (o.id === id ? { ...o, status } : o))
    );
    ApiService.apiV1AdminKitchenOrdersStatusPartialUpdate(id, { status: status as any })
      .then(() => this.refreshAll())
      .catch(() => {});
  }

  createKitchenOrder(order: KitchenOrderRecord): KitchenOrderRecord {
    const current = this._kitchenOrders();
    this._kitchenOrders.set([order, ...current]);
    return order;
  }

  updateTableStatus(tableId: string, status: TableRecord['status']): void {
    this._tables.update((tables) =>
      tables.map((t) => (t.id === tableId ? { ...t, status } : t))
    );
    ApiService.apiV1AdminTablesStatusPartialUpdate(tableId, { status: status.toLowerCase() as any })
      .then(() => this.refreshAll())
      .catch(() => {});
  }

  createReservation(res: Omit<TableReservationRecord, 'id' | 'tenantId'>): void {
    ApiService.apiV1AdminReservationsCreate({
      guestName: res.guestName,
      partySize: res.partySize,
      date: res.date,
      time: res.time,
      tableId: res.tableId,
    } as any)
      .then(() => this.refreshAll())
      .catch(() => {});
  }

  createOrPrintReceipt(orderId: string, destinations?: ('kitchen' | 'bar' | 'receipt_printer')[]): PosReceiptRecord {
    return {
      receiptNumber: `REC-${Date.now()}`,
      tenantId: this.tenantId(),
      orderId,
      orderNumber: `#${orderId}`,
      serverName: this.authService?.currentUser()?.displayName || '',
      printedAt: new Date().toISOString(),
      reprintCount: 0,
      lines: [],
      subtotal: 0,
      discountAmount: 0,
      taxAmount: 0,
      tipAmount: 0,
      totalAmount: 0,
      payments: [],
      printerDestinations: destinations || ['receipt_printer'],
    };
  }

  splitBill(_orderId: string, breakdown: BillSplitBreakdown): BillSplitBreakdown {
    return breakdown;
  }

  createHappyHourOffer(offer: Omit<HappyHourOffer, 'id' | 'tenantId'>): HappyHourOffer {
    const created: HappyHourOffer = {
      id: `hh-${Date.now()}`,
      tenantId: this.tenantId(),
      ...offer,
    };
    this._happyHourOffers.update((prev) => [...prev, created]);
    return created;
  }

  approveRefund(id: string, reason: string): void {
    this._transactions.update((txs) =>
      txs.map((tx) => (tx.id === id ? { ...tx, status: 'Refunded', description: reason } : tx))
    );
  }

  updateBrandSettings(updates: Partial<AdminBrandConfig>): void {
    this._brandConfig.update((cur) => ({ ...cur, ...updates }));
  }

  private mapApiEmployee(e: any): StaffRosterEmployee {
    const rawRole = String(e.role || 'staff');
    const roleLabel = rawRole.charAt(0).toUpperCase() + rawRole.slice(1);
    const deptMap: Record<string, string> = {
      admin: 'Management',
      manager: 'Management',
      reception: 'Reception',
      kitchen: 'Kitchen',
      housekeeping: 'Housekeeping',
      finance: 'Finance',
      staff: 'Operations',
    };
    return {
      id: String(e.id),
      tenantId: this.tenantId(),
      name: e.name || `${e.firstName || ''} ${e.lastName || ''}`.trim() || e.email,
      email: e.email || '',
      phone: e.phone || '',
      department: deptMap[rawRole.toLowerCase()] || 'Operations',
      role: roleLabel,
      attendance: e.isActive === false ? 'Absent' : 'Present',
      monthlyPay: 0,
      mustChangePassword: Boolean(e.mustChangePassword),
      tempPasswordExpiresAt: e.tempPasswordExpiresAt ?? null,
    };
  }

  async createEmployee(payload: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    role: string;
  }): Promise<{ employee: StaffRosterEmployee; credentials: TemporaryCredentials }> {
    const res = await apiRequest<{ employee: any; credentials: TemporaryCredentials }>(OpenAPI, {
      method: 'POST',
      url: '/api/v1/admin/staff',
      body: payload,
      mediaType: 'application/json',
    });
    const employee = this.mapApiEmployee(res.employee);
    this._staffRoster.update((prev) => [
      employee,
      ...prev.filter((item) => item.id !== employee.id),
    ]);
    return { employee, credentials: res.credentials };
  }

  async resetEmployeePassword(
    employeeId: string,
    reason = 'Tenant admin password reset'
  ): Promise<TemporaryCredentials> {
    const res = await apiRequest<{ employee: any; credentials: TemporaryCredentials }>(OpenAPI, {
      method: 'POST',
      url: `/api/v1/admin/staff/${encodeURIComponent(employeeId)}/reset-password`,
      body: { reason },
      mediaType: 'application/json',
    });
    const updated = this.mapApiEmployee(res.employee);
    this._staffRoster.update((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    return res.credentials;
  }
}
