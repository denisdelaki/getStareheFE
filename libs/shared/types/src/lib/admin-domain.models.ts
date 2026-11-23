export type TenantId = string;

export interface AdminKpiMetric {
  label: string;
  value: string;
  delta?: string;
  sublabel?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export interface ActivityEvent {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  timeAgo: string;
}

export interface TodayArrival {
  guest: string;
  room: string;
  arrival: string;
  amount: number;
  status: 'Confirmed' | 'Checked in' | 'Pending';
}

export interface ServiceItem {
  id: string;
  tenantId: TenantId;
  name: string;
  category: 'Spa' | 'Tours' | 'Rooms' | 'Restaurant' | 'Transfer' | 'Events' | 'Essentials' | 'Wellbeing' | string;
  duration?: string;
  description?: string;
  price: number;
  priceDisplay?: string;
  capacity?: string;
  availableDays?: string;
  timeSlots?: string[];
  tags?: string[];
  imageUrl?: string;
  availability: string;
  visibility: 'Active' | 'Draft' | 'Hidden';
  status: 'published' | 'draft' | 'archived';
  isRoomType?: boolean;
}

export type RoomStatus = 'Available' | 'Occupied' | 'Cleaning' | 'Maintenance';

export interface RoomInventoryItem {
  roomNumber: string;
  type: string;
  nightlyRate: number;
  status: RoomStatus;
  nextArrival: string;
  floor: number;
  wing?: string;
}

export interface BookingRecord {
  id: string;
  tenantId: TenantId;
  guestName: string;
  roomTitle: string;
  roomNumber: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  nights: number;
  adults: number;
  amount: number;
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  status: 'confirmed' | 'checked_in' | 'cancelled' | 'completed';
  bookingSource?: 'direct' | 'ota' | 'agents';
}

export interface TimelineRow {
  roomLabel: string;
  roomNumber: string;
  bars: {
    bookingId: string;
    guestName: string;
    startDate: string;
    endDate: string;
    color: 'gold' | 'dark';
    status: 'confirmed' | 'in_house';
  }[];
}

export interface KitchenOrderItemLine {
  quantity: number;
  name: string;
}

export type KitchenOrderStatus = 'new' | 'preparing' | 'ready' | 'on_the_way' | 'delivered';

export interface KitchenOrderRecord {
  id: string; // e.g. '1048' or 'SH-1048'
  tenantId: TenantId;
  orderNumber: string; // e.g. '#1048'
  suite: string; // e.g. 'Suite 204'
  relativeTime: string; // e.g. '2 min ago'
  deliveryMode: string; // e.g. 'Room delivery'
  items: KitchenOrderItemLine[];
  status: KitchenOrderStatus;
  totalAmount?: number;
  orderedAt?: string;
}

export interface MenuItemRecord {
  id: string;
  tenantId: TenantId;
  name: string;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Combos' | 'Drinks' | string;
  dietaryTags: string[];
  price: number;
  stockStatus: 'Available' | 'Low stock' | 'Out of stock';
  description?: string;
}

export interface IngredientStockItem {
  name: string;
  quantityRemaining: string;
}

export interface TransactionRecord {
  id: string; // e.g. 'TX-20481'
  tenantId: TenantId;
  date: string; // e.g. '13 Nov'
  guestName: string;
  method: 'Visa' | 'M-Pesa' | 'PayPal' | 'Apple Pay' | string;
  methodDisplay: string; // e.g. 'Visa •4242'
  amount: number;
  status: 'Paid' | 'Refunded' | 'Pending' | 'Failed';
  description?: string;
  type?: string;
  payoutAccount?: string;
}

export interface GuestCrmProfile {
  id: string;
  tenantId: TenantId;
  name: string;
  country: string;
  lifetimeValue: number;
  stays: string; // e.g. '4 stays'
  nextVisit: string; // e.g. '20 Nov 2026'
  nextVisitDetails?: string; // e.g. 'Ocean Suite, 20–23 Nov · Celebrating an anniversary'
  preferences: string; // e.g. 'feather-free pillow · No peanuts · English'
  segment: 'Gold member' | 'Returning' | 'Member' | 'Corporate' | string;
  email?: string;
  marketingConsent?: boolean;
}

export interface SupplierRecord {
  id: string;
  tenantId: TenantId;
  name: string;
  contactName: string;
  contactPhone: string;
  category: string;
  openPoId: string;
  openPoStatus: 'Approved' | 'Pending' | 'Delivered';
  rating: string; // e.g. '4.9 / 5'
}

export interface InventoryStockRecord {
  id: string;
  tenantId: TenantId;
  item: string;
  onHand: string;
  reorderLevel: string;
  status: 'In stock' | 'Low · Reorder';
}

export interface StaffShiftRecord {
  teamMember: string;
  department: string;
  shifts: {
    day: string; // 'MON 16'
    shift: '07:00–15:00' | 'Day off' | string;
  }[];
}

export interface StaffRosterEmployee {
  id: string;
  tenantId: TenantId;
  name: string;
  department: 'Reception' | 'Housekeeping' | 'Kitchen' | 'Maintenance' | 'Finance' | string;
  role: string;
  attendance: 'Present' | 'Absent' | 'On leave';
  monthlyPay: number; // minor units or full amount
}

export interface ReportOverviewKpis {
  roomRevenue: number;
  revPar: number;
  averageStayNights: number;
  directBookingsPercent: number;
  revenueByWeek: { week: string; amount: number; isCurrent?: boolean }[];
  bookingSources: { source: string; percent: number }[];
}

export interface AdminBrandConfig {
  propertyName: string;
  wordmarkText: string;
  primaryColor: string;
  accentColor: string;
  headlineFont: string;
  bodyFont: string;
  domain: string;
  appearance: 'Light' | 'Dark' | 'System' | 'Auto';
  heroHeadline: string;
  heroSubtitle: string;
  ctaText: string;
  imageUrl: string;
}
