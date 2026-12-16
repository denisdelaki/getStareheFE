import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  ApiError,
  ApiService,
  OpenAPI,
  apiRequest,
  stayHeaders,
  type AdminBookingListItem,
  type AdminRoomListItem,
  type AdminRoomType,
  type AdminServiceListItem,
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
  PaymentsSummary,
  PosPaymentMethod,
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

interface RoomTypePage {
  items: AdminRoomType[];
  nextCursor: string | null;
  canCreate: boolean;
}

const roomTypesUrl = '/api/v1/admin/rooms/types';

export type AdminInventoryRoom = RoomInventoryItem &
  Pick<AdminRoomListItem, 'id' | 'version' | 'notes'> & {
    roomTypeId?: string;
    images?: string[];
    roomTypeImages?: string[];
  };

type RoomRow = Omit<AdminRoomListItem, 'roomType' | 'floor'> &
  Partial<Pick<RoomInventoryItem, 'type' | 'nightlyRate' | 'nextArrival' | 'wing'>> & {
  roomType?: Pick<AdminRoomType, 'id' | 'name' | 'basePriceMinor'> & { images?: string[] };
  floor: string | number;
  number?: string;
  images?: string[];
};

type StayRow = Omit<AdminBookingListItem, 'status'> & {
  status: BookingRecord['status'];
  roomTypeId: string;
  memberLinked: boolean;
  paymentStatus?: BookingRecord['paymentStatus'];
  source?: BookingRecord['bookingSource'];
};

type StayResult = StayRow & {
  roomId: string;
  roomStatus: string;
  roomVersion: number;
  linkCode?: string;
  linkCodeExpiresAt?: string;
};

export type StayAction = 'check-in' | 'link-code' | 'check-out';
type Page<T> = { items: T[]; nextCursor: string | null };

function bookingRecord(b: StayRow, tenantId: TenantId): BookingRecord {
  return {
    id: b.id, reference: b.reference, version: b.version, tenantId,
    guestName: b.guestName, roomTitle: b.roomTitle, roomNumber: b.roomNumber,
    roomTypeId: b.roomTypeId, memberLinked: b.memberLinked,
    checkIn: b.checkIn, checkOut: b.checkOut, nights: b.nights, adults: b.adults,
    amount: Math.round(b.totalMinor / 100),
    paymentStatus: b.paymentStatus || (b.status === 'pending_payment' ? 'Pending' : 'Paid'),
    status: b.status, bookingSource: b.source || 'direct',
  };
}

export function hasRoomVersion(room: AdminInventoryRoom): boolean {
  return Number.isSafeInteger(room.version) && room.version > 0;
}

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
  if (s === 'maintenance' || s === 'out_of_service' || s === 'out_of_order') return 'Maintenance';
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
  private readonly _rooms = signal<AdminInventoryRoom[]>([]);
  private readonly _roomTypes = signal<AdminRoomType[]>([]);
  private readonly _canCreateRoomType = signal(false);
  private readonly _roomTypesError = signal('');
  private readonly _roomTypesLoading = signal(false);
  private roomTypesRequest = 0;
  private readonly _bookings = signal<BookingRecord[]>([]);
  private stayRequest = 0;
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
  private readonly _paymentsSummary = signal<PaymentsSummary>({
    currency: 'KES',
    collectedMinor: 0,
    succeededCount: 0,
    pendingMinor: 0,
    pendingCount: 0,
    refundedMinor: 0,
    refundedCount: 0,
    failedCount: 0,
    totalCount: 0,
    successRate: 0,
  });
  private readonly _paymentsLoading = signal<boolean>(false);
  private readonly _paymentsError = signal<string | null>(null);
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
  readonly canCreateRoomType = this._canCreateRoomType.asReadonly();
  readonly roomTypesError = this._roomTypesError.asReadonly();
  readonly roomTypesLoading = this._roomTypesLoading.asReadonly();
  readonly bookings = this._bookings.asReadonly();
  readonly timeline = this._timeline.asReadonly();
  readonly tables = this._tables.asReadonly();
  readonly tableReservations = this._tableReservations.asReadonly();
  readonly kitchenOrders = this._kitchenOrders.asReadonly();
  readonly menuItems = this._menuItems.asReadonly();
  readonly menuCategories = this._menuCategories.asReadonly();
  readonly happyHourOffers = this._happyHourOffers.asReadonly();
  readonly comboOffers = this._comboOffers.asReadonly();
  readonly ingredients = this._ingredients.asReadonly();
  readonly transactions = this._transactions.asReadonly();
  readonly paymentsSummary = this._paymentsSummary.asReadonly();
  readonly paymentsLoading = this._paymentsLoading.asReadonly();
  readonly paymentsError = this._paymentsError.asReadonly();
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
        this.roomTypesRequest++;
        this._roomTypes.set([]);
        this._canCreateRoomType.set(false);
        this._roomTypesError.set('');
        this._roomTypesLoading.set(false);
        this._rooms.set([]);
        this.stayRequest++;
        this._bookings.set([]);
        this._timeline.set([]);
        if (this.authService?.isAuthenticated() && (activeTenantId || !this.tenantConfigService)) {
          this.loadFromApi().catch(() => {});
        }
      });
    } else {
      this.loadFromApi().catch(() => {});
    }
  }

  async loadFromApi(): Promise<void> {
    const tenantId = this.tenantId();
    try {
      const [
        ,
        ,
        tablesRes,
        kitchenRes,
        itemsRes,
        resvRes,
        servRes,
        tenantCfgRes,
        menuCatsRes,
        staffRes,
        paymentsRes,
        guestsRes,
      ] = await Promise.allSettled([
        this.loadRoomInventory(),
        this.loadStays(),
        ApiService.apiV1AdminTablesList(),
        ApiService.apiV1AdminKitchenOrdersList(),
        ApiService.apiV1AdminMenuItemsList(),
        ApiService.apiV1AdminReservationsList(),
        ApiService.apiV1AdminServicesList(),
        ApiService.apiV1PublicTenantConfigRetrieve(),
        ApiService.apiV1PublicDiningMenuList(),
        apiRequest<any>(OpenAPI, {
          method: 'GET',
          url: '/api/v1/admin/staff',
        }),
        apiRequest<any>(OpenAPI, {
          method: 'GET',
          url: '/api/v1/admin/payments',
        }),
        apiRequest<any>(OpenAPI, {
          method: 'GET',
          url: '/api/v1/admin/guests',
        }),
        this.loadRoomTypes(),
      ]);

      if (tenantId !== this.tenantId()) return;

      if (paymentsRes.status === 'fulfilled' && paymentsRes.value) {
        this.applyPaymentsResponse(paymentsRes.value);
      }

      if (guestsRes.status === 'fulfilled' && guestsRes.value) {
        const guestList = extractList(guestsRes.value);
        const mappedGuests: GuestCrmProfile[] = guestList.map((g: any) => ({
          id: String(g.id || g.email),
          tenantId: this.tenantId(),
          name: String(g.name || g.email || 'Guest'),
          country: String(g.country || ''),
          lifetimeValue: Number(g.lifetimeValue ?? 0),
          stays: String(g.stays || '0 stays'),
          nextVisit: String(g.nextVisit || '—'),
          nextVisitDetails: String(g.nextVisitDetails || ''),
          preferences: String(g.preferences || ''),
          segment: String(g.segment || 'Guest'),
          email: String(g.email || ''),
          marketingConsent: Boolean(g.marketingConsent),
        }));
        this._guests.set(mappedGuests);
      }

      if (staffRes.status === 'fulfilled' && staffRes.value) {
        const staffList = extractList(staffRes.value);
        this._staffRoster.set(staffList.map((e: any) => this.mapApiEmployee(e)));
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

      const loadedRooms = this._rooms();
      const loadedBookings = this._bookings();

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
        const cfg: any = tenantCfgRes.value;
        this._brandConfig.set({
          propertyName: cfg.name || '',
          wordmarkText: cfg.branding?.wordmarkText || cfg.name || '',
          domain: cfg.subdomain || cfg.domain || '',
          primaryColor: cfg.branding?.primaryColor || '#1C1C1E',
          accentColor: cfg.branding?.accentColor || '#B89B5E',
          headlineFont: cfg.branding?.headlineFont || 'Newsreader',
          bodyFont: cfg.branding?.bodyFont || 'Plus Jakarta Sans',
          heroHeadline: cfg.branding?.heroTitle || cfg.branding?.heroHeadline || '',
          heroSubtitle: cfg.branding?.heroSubtitle || cfg.branding?.tagline || '',
          ctaText: cfg.branding?.ctaText || 'Reserve your stay',
          imageUrl: cfg.branding?.heroImageUrl || cfg.branding?.imageUrl || '',
          appearance: 'Light',
        });
      }

      // Compute overview stats solely from real API data
      const occupiedRooms = loadedRooms.filter((r) => r.status === 'Occupied').length;
      const totalRooms = loadedRooms.length;
      const occupancyPercent = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;
      const pendingKitchen = loadedKitchen.filter((k) => k.status !== 'delivered').length;
      const totalRev = loadedBookings.reduce((sum, b) => sum + (b.amount || 0), 0);
      const todayIso = new Date().toISOString().slice(0, 10);
      const activeBookingsCount = loadedBookings.filter((b) => b.status === 'confirmed').length;
      const arrivals = loadedBookings.filter(b =>
        b.status === 'confirmed' || b.status === 'checked_in' || b.status === 'pending_payment',
      );
      const todayArrivalsCount = arrivals.filter((b) => b.checkIn === todayIso).length;

      const todayArrivals: TodayArrival[] = arrivals.slice(0, 10).map((b) => ({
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

      // Compute tenant-scoped reports & EOD figures dynamically from real API data
      const avgStay =
        loadedBookings.length > 0
          ? Math.round(
              (loadedBookings.reduce((sum, b) => sum + (b.nights || 1), 0) /
                loadedBookings.length) *
                10,
            ) / 10
          : 0;
      const revPar = totalRooms > 0 ? Math.round(totalRev / totalRooms) : 0;
      const directCount = loadedBookings.filter(
        (b) => (b.bookingSource || 'direct').toLowerCase() === 'direct',
      ).length;
      const directPercent =
        loadedBookings.length > 0 ? Math.round((directCount / loadedBookings.length) * 100) : 0;

      const sourceCounts = new Map<string, number>();
      for (const b of loadedBookings) {
        const key = b.bookingSource ? String(b.bookingSource) : 'Direct';
        const label = key.charAt(0).toUpperCase() + key.slice(1);
        sourceCounts.set(label, (sourceCounts.get(label) || 0) + 1);
      }
      const bookingSources = Array.from(sourceCounts.entries()).map(([source, count]) => ({
        source,
        percent:
          loadedBookings.length > 0 ? Math.round((count / loadedBookings.length) * 100) : 0,
      }));

      const weekBuckets = new Map<string, number>();
      for (const b of loadedBookings) {
        const label = b.checkIn ? b.checkIn.slice(5, 10) : 'Recent';
        weekBuckets.set(label, (weekBuckets.get(label) || 0) + (b.amount || 0));
      }
      const revenueByWeek = Array.from(weekBuckets.entries())
        .slice(0, 7)
        .map(([week, amount], idx, arr) => ({
          week,
          amount,
          isCurrent: idx === arr.length - 1,
        }));

      this._reports.set({
        roomRevenue: totalRev,
        revPar,
        averageStayNights: avgStay,
        directBookingsPercent: directPercent,
        revenueByWeek,
        bookingSources,
      });

      const settledTxs = this._transactions().filter((t) => t.status === 'Paid');
      const txTotal = settledTxs.reduce((sum, t) => sum + (t.amount || 0), 0);
      const methodMap = new Map<string, { amount: number; count: number }>();
      for (const tx of settledTxs) {
        const m = tx.methodDisplay || tx.method || 'Payment';
        const cur = methodMap.get(m) || { amount: 0, count: 0 };
        methodMap.set(m, { amount: cur.amount + (tx.amount || 0), count: cur.count + 1 });
      }
      const taxEstimate = Math.round(txTotal * (16 / 116));
      this._endOfDayReport.set({
        reportDate: todayIso,
        generatedAt: new Date().toISOString(),
        tenantId: String(this.tenantId()),
        totalRevenue: txTotal,
        netSales: Math.max(0, txTotal - taxEstimate),
        totalTaxes: taxEstimate,
        totalTips: 0,
        totalDiscounts: 0,
        coversTotal: loadedKitchen.length,
        ordersCount: loadedKitchen.length,
        averageSpendPerCover:
          loadedKitchen.length > 0 ? Math.round(txTotal / loadedKitchen.length) : 0,
        paymentMethodBreakdown: Array.from(methodMap.entries()).map(([method, v]) => ({
          method: method as PosPaymentMethod,
          amount: v.amount,
          count: v.count,
        })),
        serverBreakdown: [],
        categorySales: [],
        cashDrawer: {
          openingFloat: 0,
          cashSales: methodMap.get('Cash')?.amount || 0,
          cashPaidOut: 0,
          expectedInDrawer: methodMap.get('Cash')?.amount || 0,
        },
      });
    } catch {
      // Keep current state on network error
    }
  }

  refreshAll(): void {
    this.loadFromApi().catch(() => {});
  }

  // Mutations backed by API endpoints
  async createService(
    item: Omit<ServiceItem, 'id' | 'tenantId'>,
    images: string[] = [],
  ): Promise<ServiceItem> {
    const tenantId = this.tenantId();
    const uniqueSlug = `${slugifyName(item.name)}-${Date.now().toString(36)}`;
    const response = await apiRequest<AdminServiceListItem>(OpenAPI, {
      method: 'POST',
      url: '/api/v1/admin/services',
      mediaType: 'application/json',
      body: {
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
        images,
      },
    });
    const created: ServiceItem = { ...item, id: response.id, tenantId };
    if (this.tenantId() === tenantId) {
      this._services.update((prev) => [created, ...prev]);
    }
    return created;
  }

  getServiceImages(id: string): Promise<{ images: string[] }> {
    return apiRequest<{ images: string[] }>(OpenAPI, {
      method: 'GET',
      url: '/api/v1/admin/services/{id}/images',
      path: { id },
    });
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

  async loadRoomInventory(): Promise<AdminInventoryRoom[]> {
    const tenantId = this.tenantId();
    const response: unknown = await ApiService.apiV1AdminRoomsList();
    const rows: RoomRow[] = [...extractList(response)];
    let cursor = response && typeof response === 'object' && 'nextCursor' in response
      ? response.nextCursor : null;
    while (typeof cursor === 'string' && cursor && tenantId === this.tenantId()) {
      const page = await apiRequest<Page<RoomRow>>(OpenAPI, {
        method: 'GET', url: '/api/v1/admin/rooms', query: { cursor, limit: 100 },
      });
      rows.push(...page.items);
      cursor = page.nextCursor;
    }
    if (tenantId !== this.tenantId()) throw new Error('The active property changed.');
    const current = new Map(this._rooms().map(room => [room.id, room]));
    const rooms = rows.map((r): AdminInventoryRoom => {
      const known = current.get(r.id);
      // A GET started before a successful status PATCH can finish after it.
      if (known && known.version > r.version) return known;
      return {
        id: r.id,
        version: r.version,
        notes: r.notes || '',
        roomNumber: r.roomNumber || r.number || String(r.id),
        roomTypeId: r.roomType?.id,
        type: r.roomType?.name || r.type || '',
        status: normalizeRoomStatus(r.status),
        floor: typeof r.floor === 'number' ? r.floor : parseInt(r.floor, 10) || 1,
        nightlyRate: r.roomType?.basePriceMinor
          ? Math.round(r.roomType.basePriceMinor / 100)
          : Number(r.nightlyRate ?? 0),
        nextArrival: r.nextArrival || '',
        wing: r.wing || r.notes || '',
        images: Array.isArray(r.images) ? r.images : [],
        roomTypeImages: Array.isArray(r.roomType?.images) ? r.roomType.images : [],
      };
    });
    this._rooms.set(rooms);
    return rooms;
  }

  async updateRoomStatus(room: AdminInventoryRoom, status: RoomStatus): Promise<AdminInventoryRoom> {
    if (!hasRoomVersion(room) || !this._rooms().some(item => item.id === room.id)) {
      throw new Error('Refresh this room before changing its status.');
    }
    const tenantId = this.tenantId();
    const saved = await apiRequest<AdminRoomListItem>(OpenAPI, {
      method: 'PATCH',
      url: '/api/v1/admin/rooms/{roomNumber}/status',
      path: { roomNumber: room.roomNumber },
      headers: { 'If-Match': `"${room.version}"` },
      mediaType: 'application/json',
      body: { status: status.toLowerCase() },
    });
    if (tenantId !== this.tenantId() || saved.id !== room.id) {
      throw new Error('The selected room changed while saving.');
    }
    const updated = { ...room, status: normalizeRoomStatus(saved.status), version: saved.version };
    this._rooms.update(rooms => rooms.map(item =>
      item.id === room.id && item.version <= saved.version ? updated : item,
    ));
    this.refreshAll();
    return updated;
  }

  async loadRoomTypes(): Promise<void> {
    const request = ++this.roomTypesRequest;
    this._roomTypesLoading.set(true);
    this._roomTypesError.set('');
    try {
      const types: AdminRoomType[] = [];
      let cursor: string | null = null;
      let page: RoomTypePage;
      do {
        page = await apiRequest<RoomTypePage>(OpenAPI, {
          method: 'GET',
          url: roomTypesUrl,
          query: { cursor, limit: 100 },
        });
        if (request !== this.roomTypesRequest) return;
        types.push(...page.items);
        cursor = page.nextCursor;
      } while (cursor);
      this._roomTypes.set(types);
      this._canCreateRoomType.set(page.canCreate);
    } catch (error) {
      if (request !== this.roomTypesRequest) return;
      this._canCreateRoomType.set(false);
      this._roomTypesError.set(
        (error instanceof ApiError && error.body?.error?.message) || 'Could not load room types.',
      );
    } finally {
      if (request === this.roomTypesRequest) this._roomTypesLoading.set(false);
    }
  }

  async createRoomType(
    input: Pick<AdminRoomType, 'name' | 'description' | 'basePriceMinor' | 'isPublished'> & {
      images?: string[];
    },
  ): Promise<AdminRoomType> {
    const tenantId = this.tenantId();
    const created = await apiRequest<AdminRoomType>(OpenAPI, {
      method: 'POST',
      url: roomTypesUrl,
      mediaType: 'application/json',
      body: input,
    });
    if (this.tenantId() !== tenantId) {
      throw new Error('The active property changed while saving the room type.');
    }
    // A catalog refresh started before the POST may still have the old list.
    this.roomTypesRequest++;
    this._roomTypesLoading.set(false);
    this._roomTypes.update(types => [created, ...types.filter(type => type.id !== created.id)]);
    return created;
  }

  async updateRoomType(
    roomType: Pick<AdminRoomType, 'id'> & { version?: number },
    input: Partial<Pick<AdminRoomType, 'name' | 'description' | 'basePriceMinor' | 'isPublished'>> & {
      images?: string[];
    },
  ): Promise<AdminRoomType> {
    const tenantId = this.tenantId();
    const headers: Record<string, string> = {};
    if (typeof roomType.version === 'number' && roomType.version > 0) {
      headers['If-Match'] = `"${roomType.version}"`;
    }
    const updated = await apiRequest<AdminRoomType>(OpenAPI, {
      method: 'PATCH',
      url: '/api/v1/admin/rooms/types/{id}',
      path: { id: roomType.id },
      headers: Object.keys(headers).length ? headers : undefined,
      mediaType: 'application/json',
      body: input,
    });
    if (this.tenantId() !== tenantId) {
      throw new Error('The active property changed while saving the room type.');
    }
    this.roomTypesRequest++;
    this._roomTypesLoading.set(false);
    this._roomTypes.update(types =>
      types.map(type => (type.id === updated.id ? updated : type)),
    );
    void this.loadRoomInventory().catch(() => {});
    return updated;
  }

  async createRoom(
    item: Pick<RoomInventoryItem, 'roomNumber' | 'status' | 'floor' | 'wing'> & {
      roomTypeId: string;
      notes?: string;
      images?: string[];
    },
  ): Promise<void> {
    await apiRequest(OpenAPI, {
      method: 'POST',
      url: '/api/v1/admin/rooms',
      mediaType: 'application/json',
      body: {
        roomTypeId: item.roomTypeId,
        roomNumber: item.roomNumber,
        floor: String(item.floor ?? 1),
        status: item.status.toLowerCase() as RoomStatusEnum,
        notes: item.notes || item.wing || '',
        ...(item.images && item.images.length > 0 ? { images: item.images } : {}),
      },
    });
    await this.loadFromApi();
  }

  async updateRoom(
    room: Pick<AdminInventoryRoom, 'id'> & { version?: number },
    item: Pick<RoomInventoryItem, 'roomNumber' | 'status' | 'floor' | 'wing'> & {
      roomTypeId: string;
      notes?: string;
      images: string[];
    },
  ): Promise<void> {
    const headers: Record<string, string> = {};
    if (typeof room.version === 'number' && room.version > 0) {
      headers['If-Match'] = `"${room.version}"`;
    }
    await apiRequest(OpenAPI, {
      method: 'PATCH',
      url: '/api/v1/admin/rooms/{id}',
      path: { id: room.id },
      headers: Object.keys(headers).length ? headers : undefined,
      mediaType: 'application/json',
      body: {
        roomTypeId: item.roomTypeId,
        roomNumber: item.roomNumber,
        floor: String(item.floor ?? 1),
        status: item.status.toLowerCase() as RoomStatusEnum,
        notes: item.notes ?? item.wing ?? '',
        images: item.images,
      },
    });
    await this.loadFromApi();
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

  async loadStays(): Promise<void> {
    const tenantId = this.tenantId();
    const request = ++this.stayRequest;
    const fetchBookings = async () => {
      const bookings: BookingRecord[] = [];
      let cursor: string | null = null;
      do {
        const page: Page<StayRow> = await apiRequest<Page<StayRow>>(OpenAPI, {
          method: 'GET', url: '/api/v1/admin/bookings', query: { cursor, limit: 100 },
        });
        if (request !== this.stayRequest || tenantId !== this.tenantId()) return;
        bookings.push(...page.items.map(row => bookingRecord(row, tenantId)));
        cursor = page.nextCursor;
      } while (cursor);
      this._bookings.set(bookings);
    };
    const fetchTimeline = async () => {
      const rows = await ApiService.apiV1AdminBookingsTimelineList();
      if (request === this.stayRequest && tenantId === this.tenantId()) {
        this._timeline.set(extractList(rows));
      }
    };
    await Promise.all([fetchBookings(), fetchTimeline()]);
  }

  async changeStay(booking: BookingRecord, action: StayAction, roomId?: string): Promise<StayResult> {
    const tenantId = this.tenantId();
    if (booking.tenantId !== tenantId || !this._bookings().some(b => b.id === booking.id)) {
      throw new Error('Refresh bookings for the current property.');
    }
    if (action === 'check-in' && !roomId) throw new Error('Choose an available room.');
    const saved = await apiRequest<StayResult>(OpenAPI, {
      method: 'POST', url: `/api/v1/admin/bookings/{id}/${action}`, path: { id: booking.id },
      headers: stayHeaders(booking.version),
      ...(action === 'check-in' ? { body: { roomId }, mediaType: 'application/json' } : {}),
    });
    if (tenantId !== this.tenantId() || saved.id !== booking.id) {
      throw new Error('The selected booking changed while saving.');
    }
    this.stayRequest++;
    this._bookings.update(rows => rows.map(b =>
      b.id === saved.id && (b.version ?? 0) <= saved.version ? bookingRecord(saved, tenantId) : b,
    ));
    this._rooms.update(rooms => rooms.map(room =>
      room.id === saved.roomId && room.version <= saved.roomVersion
        ? { ...room, status: normalizeRoomStatus(saved.roomStatus), version: saved.roomVersion }
        : room,
    ));
    if (action === 'check-out') {
      this._timeline.update(rows => rows.map(row => ({
        ...row, bars: row.bars.filter((bar: { bookingId: string }) => bar.bookingId !== saved.id),
      })));
    }
    this.refreshAll();
    return saved;
  }

  async updateKitchenOrderStatus(id: string, status: KitchenOrderRecord['status']): Promise<void> {
    await ApiService.apiV1AdminKitchenOrdersStatusPartialUpdate(id, { status: status as any });
    await this.loadFromApi();
  }

  createKitchenOrder(order: KitchenOrderRecord): KitchenOrderRecord {
    const current = this._kitchenOrders();
    this._kitchenOrders.set([order, ...current]);
    return order;
  }

  updateTableStatus(tableId: string, status: TableRecord['status']): void {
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

  private mapApiPayment(p: any): TransactionRecord {
    const rawStatus = String(p.displayStatus || p.status || 'pending').toLowerCase();
    let status: TransactionRecord['status'] = 'Pending';
    if (rawStatus === 'paid' || rawStatus === 'succeeded') status = 'Paid';
    else if (rawStatus === 'refunded') status = 'Refunded';
    else if (rawStatus === 'failed' || rawStatus === 'cancelled') status = 'Failed';

    const createdAt = typeof p.createdAt === 'string' ? p.createdAt : '';
    let formattedDate = '';
    if (createdAt) {
      const d = new Date(createdAt);
      if (!Number.isNaN(d.getTime())) {
        formattedDate = d.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
      }
    }

    const amount =
      typeof p.amount === 'number'
        ? p.amount
        : p.amountMinor != null
          ? Math.round((Number(p.amountMinor) / 100) * 100) / 100
          : 0;

    return {
      id: String(p.id),
      reference: String(p.reference || p.id),
      tenantId: (p.tenantId || this.tenantId()) as TenantId,
      date: formattedDate || String(p.date || ''),
      createdAt,
      guestName: String(p.guestName || 'Guest'),
      method: String(p.method || p.paymentMethod || p.gateway || 'Payment'),
      methodDisplay: String(p.methodDisplay || p.method || p.paymentMethod || 'Payment'),
      amount,
      currency: String(p.currency || 'KES'),
      status,
      description: String(p.description || ''),
      gatewayReference: String(p.gatewayReference || ''),
      phoneNumber: String(p.phoneNumber || ''),
      refundReason: String(p.refundReason || ''),
    };
  }

  private applyPaymentsResponse(res: any): void {
    const items = extractList(res).map((p: any) => this.mapApiPayment(p));
    this._transactions.set(items);
    if (res && typeof res === 'object' && res.summary) {
      const s = res.summary;
      this._paymentsSummary.set({
        currency: String(s.currency || 'KES'),
        collectedMinor: Number(s.collectedMinor ?? 0),
        succeededCount: Number(s.succeededCount ?? 0),
        pendingMinor: Number(s.pendingMinor ?? 0),
        pendingCount: Number(s.pendingCount ?? 0),
        refundedMinor: Number(s.refundedMinor ?? 0),
        refundedCount: Number(s.refundedCount ?? 0),
        failedCount: Number(s.failedCount ?? 0),
        totalCount: Number(s.totalCount ?? items.length),
        successRate: Number(s.successRate ?? 0),
      });
    }
  }

  async loadPayments(params?: { status?: string; search?: string }): Promise<void> {
    this._paymentsLoading.set(true);
    this._paymentsError.set(null);
    try {
      const query: Record<string, string> = {};
      if (params?.status && params.status !== 'all') {
        query['status'] = params.status;
      }
      if (params?.search?.trim()) {
        query['search'] = params.search.trim();
      }
      const res = await apiRequest<any>(OpenAPI, {
        method: 'GET',
        url: '/api/v1/admin/payments',
        query: Object.keys(query).length ? query : undefined,
      });
      this.applyPaymentsResponse(res);
    } catch (err: any) {
      const msg =
        err?.body?.error?.message ||
        err?.message ||
        'Unable to load payment transactions for this property.';
      this._paymentsError.set(msg);
    } finally {
      this._paymentsLoading.set(false);
    }
  }

  async approveRefund(id: string, reason: string): Promise<TransactionRecord> {
    const res = await apiRequest<{ payment: any; summary?: PaymentsSummary }>(OpenAPI, {
      method: 'POST',
      url: `/api/v1/admin/payments/${encodeURIComponent(id)}/refund`,
      body: { reason },
      mediaType: 'application/json',
    });
    const updated = this.mapApiPayment(res.payment);
    this._transactions.update((txs) =>
      txs.map((tx) => (tx.id === updated.id ? updated : tx))
    );
    if (res.summary) {
      this._paymentsSummary.set(res.summary);
    }
    return updated;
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
