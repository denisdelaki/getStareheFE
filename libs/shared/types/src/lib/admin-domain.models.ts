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

export type KitchenStation = 'kitchen' | 'bar' | 'grill' | 'pastry' | 'prep';

export interface ItemModifierOption {
  id: string;
  name: string;
  priceDelta: number;
}

export interface ItemModifierGroup {
  id: string;
  name: string;
  required: boolean;
  minSelections: number;
  maxSelections: number;
  options: ItemModifierOption[];
}

export interface SelectedModifier {
  groupId: string;
  groupName: string;
  optionId: string;
  optionName: string;
  priceDelta: number;
}

export interface TableRecord {
  id: string;
  tenantId: TenantId;
  tableNumber: string;
  label?: string;
  capacity: number;
  section: 'Main Dining' | 'Terrace' | 'Bar' | 'Garden' | 'Private Dining';
  status: 'Available' | 'Occupied' | 'Reserved' | 'Cleaning';
  activeOrderId?: string;
  activeOrderTotal?: number;
  assignedServer?: string;
  qrToken: string;
}

export interface TableReservationRecord {
  id: string;
  tenantId: TenantId;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  partySize: number;
  tableId?: string;
  tableNumber?: string;
  date: string;
  time: string;
  specialRequests?: string;
  status: 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no_show';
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
  reference?: string;
  version?: number;
  roomTypeId?: string;
  memberLinked?: boolean;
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
  status: 'pending_payment' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled' | 'completed';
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
  modifiers?: string[];
  unitPrice?: number;
  station?: KitchenStation;
}

export type KitchenOrderStatus = 'new' | 'preparing' | 'ready' | 'on_the_way' | 'delivered';
export type FulfillmentType = 'dine_in' | 'takeaway' | 'delivery' | 'room_service';

export interface KitchenOrderRecord {
  id: string; // e.g. '1048' or 'SH-1048'
  tenantId: TenantId;
  orderNumber: string; // e.g. '#1048'
  suite: string; // e.g. 'Suite 204' or 'Table 12'
  tableNumber?: string;
  fulfillmentType?: FulfillmentType;
  relativeTime: string; // e.g. '2 min ago'
  deliveryMode: string; // e.g. 'Room delivery', 'Dine-in (Table 12)', 'Takeaway'
  items: KitchenOrderItemLine[];
  status: KitchenOrderStatus;
  totalAmount?: number;
  orderedAt?: string;
  serverName?: string;
  receiptNumber?: string;
  printerDestinations?: ('kitchen' | 'bar' | 'receipt_printer')[];
  paymentStatus?: 'unpaid' | 'paid' | 'split';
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
  imageUrl?: string;
  station?: KitchenStation;
  modifierGroups?: ItemModifierGroup[];
  isHappyHourEligible?: boolean;
  happyHourPrice?: number;
}

export type PosPaymentMethod = 'Cash' | 'Visa' | 'Mastercard' | 'M-Pesa' | 'Room Charge' | 'Complimentary';

export interface PaymentSplitRecord {
  id: string;
  method: PosPaymentMethod;
  amount: number;
  reference?: string;
  paidAt: string;
}

export interface BillSplitBreakdown {
  splitType: 'equal' | 'by_item' | 'custom';
  partsCount: number;
  splits: {
    partNumber: number;
    amount: number;
    paid: boolean;
    method?: PosPaymentMethod;
  }[];
}

export interface PosReceiptRecord {
  receiptNumber: string; // e.g. 'REC-2026-1048'
  tenantId: string;
  orderId: string;
  orderNumber: string;
  tableNumber?: string;
  serverName: string;
  printedAt: string;
  reprintCount: number;
  lines: {
    name: string;
    quantity: number;
    unitPrice: number;
    modifiersSummary?: string;
    lineTotal: number;
  }[];
  subtotal: number;
  discountAmount: number;
  discountReason?: string;
  taxAmount: number;
  tipAmount: number;
  totalAmount: number;
  payments: PaymentSplitRecord[];
  printerDestinations: ('kitchen' | 'bar' | 'receipt_printer')[];
}

export interface HappyHourOffer {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  daysOfWeek: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday')[];
  startTime: string; // '16:00'
  endTime: string;   // '19:00'
  discountPercent?: number; // e.g. 25%
  applicableCategory?: string;
  applicableDishIds?: string[];
  active: boolean;
}

export interface ComboOffer {
  id: string;
  tenantId: string;
  title: string;
  dishIds: string[];
  originalPrice: number;
  comboPrice: number;
  savingsDisplay: string;
  description: string;
  active: boolean;
}

export interface ServerSalesBreakdown {
  serverId: string;
  serverName: string;
  coversServed: number;
  ordersCount: number;
  totalSales: number;
  tipsCollected: number;
  averageOrderValue: number;
  topSellingItem: string;
}

export interface ItemSalesPerformance {
  dishId: string;
  dishName: string;
  category: string;
  quantitySold: number;
  grossRevenue: number;
  station: KitchenStation;
}

export interface EndOfDayReport {
  reportDate: string; // '2026-11-23'
  generatedAt: string;
  tenantId: string;
  totalRevenue: number;
  netSales: number;
  totalTaxes: number;
  totalTips: number;
  totalDiscounts: number;
  coversTotal: number;
  ordersCount: number;
  averageSpendPerCover: number;
  paymentMethodBreakdown: { method: PosPaymentMethod; amount: number; count: number }[];
  serverBreakdown: ServerSalesBreakdown[];
  categorySales: { category: string; amount: number; count: number }[];
  cashDrawer: {
    openingFloat: number;
    cashSales: number;
    cashPaidOut: number;
    expectedInDrawer: number;
  };
}

export interface InventoryDepletionRecord {
  ingredientId: string;
  ingredientName: string;
  unit: string;
  openingStock: number;
  consumedToday: number;
  currentStock: number;
  reorderThreshold: number;
  status: 'Normal' | 'Low' | 'Critical';
}

export interface IngredientStockItem {
  name: string;
  quantityRemaining: string;
}

export interface TransactionRecord {
  id: string; // UUID or public reference
  reference?: string; // e.g. 'PAY-8F3A21C9D0'
  tenantId: TenantId;
  date: string; // e.g. '15 Dec 2026'
  createdAt?: string; // ISO timestamp
  guestName: string;
  method: 'Visa' | 'M-Pesa' | 'PayPal' | 'Apple Pay' | string;
  methodDisplay: string; // e.g. 'M-Pesa' or 'Card'
  amount: number;
  currency?: string; // e.g. 'KES'
  status: 'Paid' | 'Refunded' | 'Pending' | 'Failed';
  description?: string;
  type?: string;
  payoutAccount?: string;
  gatewayReference?: string;
  phoneNumber?: string;
  refundReason?: string;
}

export interface PaymentsSummary {
  currency: string;
  collectedMinor: number;
  succeededCount: number;
  pendingMinor: number;
  pendingCount: number;
  refundedMinor: number;
  refundedCount: number;
  failedCount: number;
  totalCount: number;
  successRate: number;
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
  email?: string;
  phone?: string;
  department: 'Reception' | 'Housekeeping' | 'Kitchen' | 'Maintenance' | 'Finance' | string;
  role: string;
  attendance: 'Present' | 'Absent' | 'On leave';
  monthlyPay: number; // minor units or full amount
  mustChangePassword?: boolean;
  tempPasswordExpiresAt?: string | null;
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
