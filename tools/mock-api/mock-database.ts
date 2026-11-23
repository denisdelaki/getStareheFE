import type {
  AdminBrandConfig,
  AdminKpiMetric,
  BookingRecord,
  GuestCrmProfile,
  InventoryStockRecord,
  KitchenOrderRecord,
  MenuItemRecord,
  ReportOverviewKpis,
  RoomInventoryItem,
  ServiceItem,
  StaffRosterEmployee,
  StaffShiftRecord,
  SupplierRecord,
  TimelineRow,
  TodayArrival,
  TransactionRecord,
} from '@org/shared-types';
import type { TenantId } from '@org/shared-tenant';

export interface TenantDataStore {
  kpis: AdminKpiMetric[];
  revenueWeek: { caption: string; bars: { day: string; amount: number; isCurrent?: boolean }[] };
  happeningNow: { id: string; title: string; subtitle: string; timeAgo: string }[];
  todayArrivals: TodayArrival[];
  services: ServiceItem[];
  rooms: RoomInventoryItem[];
  bookings: BookingRecord[];
  timeline: TimelineRow[];
  kitchenOrders: KitchenOrderRecord[];
  menuItems: MenuItemRecord[];
  ingredients: { name: string; quantityRemaining: string }[];
  transactions: TransactionRecord[];
  guests: GuestCrmProfile[];
  suppliers: SupplierRecord[];
  inventory: InventoryStockRecord[];
  staffShifts: StaffShiftRecord[];
  staffRoster: StaffRosterEmployee[];
  reports: ReportOverviewKpis;
  brand: AdminBrandConfig;
}

export const STAREHE_SEED_DATA: TenantDataStore = {
  kpis: [
    { label: 'OCCUPANCY', value: '84%', delta: '↑ 6.2% vs last month', trend: 'up' },
    { label: 'REVENUE TODAY', value: 'KES 428k', delta: '↑ 12.8% vs last month', trend: 'up' },
    { label: 'AVERAGE DAILY RATE', value: 'KES 25,400', delta: '↑ 4.1% vs last month', trend: 'up' },
    { label: 'DINING ORDERS', value: '32', sublabel: '8 awaiting preparation', trend: 'neutral' },
  ],
  revenueWeek: {
    caption: 'LAST 7 DAYS / KES 2.84M',
    bars: [
      { day: 'Sat', amount: 260000 },
      { day: 'Sun', amount: 310000 },
      { day: 'Mon', amount: 280000 },
      { day: 'Tue', amount: 410000 },
      { day: 'Wed', amount: 340000 },
      { day: 'Thu', amount: 430000 },
      { day: 'Fri', amount: 480000, isCurrent: true },
    ],
  },
  happeningNow: [
    { id: '1', title: 'Check-in completed', subtitle: 'Daniel Kariuki · Ocean Suite', timeAgo: 'Just now' },
    { id: '2', title: 'New reservation', subtitle: 'David O. · Garden Retreat', timeAgo: '5m ago' },
    { id: '3', title: 'Room ready', subtitle: 'Suite 206 · Housekeeping', timeAgo: '12m ago' },
    { id: '4', title: 'Payment received', subtitle: 'KES 97,440 · Visa', timeAgo: '20m ago' },
  ],
  todayArrivals: [
    { guest: 'Daniel Kariuki', room: 'Ocean Suite · 204', arrival: '14:00', amount: 97440, status: 'Confirmed' },
    { guest: 'David Otieno', room: 'Garden Retreat · 108', arrival: '15:30', amount: 76560, status: 'Confirmed' },
  ],
  services: [
    { id: 'srv_1', tenantId: 'tenant-starehe' as TenantId, name: 'Coastal restoration', category: 'Spa', price: 8500, availability: 'Daily · 10:00–18:00', visibility: 'Active', status: 'published' },
    { id: 'srv_2', tenantId: 'tenant-starehe' as TenantId, name: 'Sunset dhow sailing', category: 'Tours', price: 6000, availability: 'Tue–Sun · 16:00', visibility: 'Active', status: 'published' },
    { id: 'srv_3', tenantId: 'tenant-starehe' as TenantId, name: 'Ocean Suite', category: 'Rooms', price: 28000, availability: '8 rooms · nightly', visibility: 'Active', status: 'published', isRoomType: true },
    { id: 'srv_4', tenantId: 'tenant-starehe' as TenantId, name: 'Signature dining', category: 'Restaurant', price: 850, priceDisplay: 'From KES 850', availability: 'Daily · 07:00–22:00', visibility: 'Active', status: 'published' },
    { id: 'srv_5', tenantId: 'tenant-starehe' as TenantId, name: 'Airport welcome', category: 'Transfer', price: 4500, availability: '24-hour request', visibility: 'Active', status: 'published' },
    { id: 'srv_6', tenantId: 'tenant-starehe' as TenantId, name: 'Conference pavilion', category: 'Events', price: 45000, availability: 'By reservation', visibility: 'Draft', status: 'draft' },
    { id: 'srv_7', tenantId: 'tenant-starehe' as TenantId, name: 'Laundry & pressing', category: 'Essentials', price: 500, priceDisplay: 'From KES 500', availability: 'Daily · 08:00–18:00', visibility: 'Active', status: 'published' },
    { id: 'srv_8', tenantId: 'tenant-starehe' as TenantId, name: 'Coastal yoga', category: 'Wellbeing', duration: '60 minutes', description: 'A gentle oceanfront practice for all levels.', price: 2000, capacity: '12 guests', availableDays: 'Monday — Friday', timeSlots: ['07:00', '08:30'], tags: ['Wellness', 'Outdoor', 'All levels'], availability: 'Mon–Fri · 07:00', visibility: 'Active', status: 'published' },
  ],
  rooms: [
    { roomNumber: '204', type: 'Ocean Suite', nightlyRate: 28000, status: 'Occupied', nextArrival: '23 Nov', floor: 2, wing: 'Ocean wing' },
    { roomNumber: '205', type: 'Ocean Suite', nightlyRate: 28000, status: 'Available', nextArrival: '20 Nov', floor: 2, wing: 'Ocean wing' },
    { roomNumber: '206', type: 'Ocean Suite', nightlyRate: 28000, status: 'Cleaning', nextArrival: 'Today 15:30', floor: 2, wing: 'Ocean wing' },
    { roomNumber: '108', type: 'Garden Retreat', nightlyRate: 22000, status: 'Available', nextArrival: 'Today 15:30', floor: 1, wing: 'Garden wing' },
    { roomNumber: '109', type: 'Garden Retreat', nightlyRate: 22000, status: 'Maintenance', nextArrival: '—', floor: 1, wing: 'Garden wing' },
    { roomNumber: '201', type: 'Ocean Suite', nightlyRate: 28000, status: 'Available', nextArrival: '24 Nov', floor: 2, wing: 'Ocean wing' },
    { roomNumber: '202', type: 'Ocean Suite', nightlyRate: 28000, status: 'Available', nextArrival: '25 Nov', floor: 2, wing: 'Ocean wing' },
    { roomNumber: '203', type: 'Ocean Suite', nightlyRate: 28000, status: 'Available', nextArrival: '22 Nov', floor: 2, wing: 'Ocean wing' },
    { roomNumber: '207', type: 'Ocean Suite', nightlyRate: 28000, status: 'Available', nextArrival: '26 Nov', floor: 2, wing: 'Ocean wing' },
    { roomNumber: '208', type: 'Ocean Suite', nightlyRate: 28000, status: 'Available', nextArrival: '27 Nov', floor: 2, wing: 'Ocean wing' },
  ],
  bookings: [
    { id: 'SH-2026-0482', tenantId: 'tenant-starehe' as TenantId, guestName: 'Amelia Reed', roomTitle: 'Ocean Suite', roomNumber: '204', checkIn: '2026-11-20', checkOut: '2026-11-23', nights: 3, adults: 2, amount: 97440, paymentStatus: 'Paid', status: 'confirmed' },
    { id: 'SH-2026-0480', tenantId: 'tenant-starehe' as TenantId, guestName: 'David Otieno', roomTitle: 'Ocean Suite', roomNumber: '205', checkIn: '2026-11-17', checkOut: '2026-11-19', nights: 2, adults: 2, amount: 64960, paymentStatus: 'Paid', status: 'checked_in' },
    { id: 'SH-2026-0481', tenantId: 'tenant-starehe' as TenantId, guestName: 'Sophie Williams', roomTitle: 'Ocean Suite', roomNumber: '206', checkIn: '2026-11-18', checkOut: '2026-11-21', nights: 3, adults: 1, amount: 97440, paymentStatus: 'Paid', status: 'confirmed' },
    { id: 'SH-2026-0479', tenantId: 'tenant-starehe' as TenantId, guestName: 'Liam Chen', roomTitle: 'Garden Retreat', roomNumber: '108', checkIn: '2026-11-17', checkOut: '2026-11-19', nights: 2, adults: 2, amount: 51040, paymentStatus: 'Paid', status: 'checked_in' },
    { id: 'SH-2026-0483', tenantId: 'tenant-starehe' as TenantId, guestName: 'Aisha Hassan', roomTitle: 'Garden Retreat', roomNumber: '109', checkIn: '2026-11-19', checkOut: '2026-11-21', nights: 2, adults: 2, amount: 51040, paymentStatus: 'Paid', status: 'confirmed' },
    { id: 'SH-2026-0477', tenantId: 'tenant-starehe' as TenantId, guestName: 'James Mwangi', roomTitle: 'Villa', roomNumber: '301', checkIn: '2026-11-17', checkOut: '2026-11-21', nights: 4, adults: 4, amount: 185600, paymentStatus: 'Paid', status: 'checked_in' },
  ],
  timeline: [
    { roomLabel: 'Ocean · 204', roomNumber: '204', bars: [{ bookingId: 'SH-2026-0482', guestName: 'Amelia Reed', startDate: '2026-11-20', endDate: '2026-11-23', color: 'gold', status: 'confirmed' }] },
    { roomLabel: 'Ocean · 205', roomNumber: '205', bars: [{ bookingId: 'SH-2026-0480', guestName: 'David Otieno', startDate: '2026-11-17', endDate: '2026-11-19', color: 'dark', status: 'in_house' }] },
    { roomLabel: 'Ocean · 206', roomNumber: '206', bars: [{ bookingId: 'SH-2026-0481', guestName: 'Sophie Williams', startDate: '2026-11-18', endDate: '2026-11-21', color: 'gold', status: 'confirmed' }] },
    { roomLabel: 'Garden · 108', roomNumber: '108', bars: [{ bookingId: 'SH-2026-0479', guestName: 'Liam Chen', startDate: '2026-11-17', endDate: '2026-11-19', color: 'dark', status: 'in_house' }] },
    { roomLabel: 'Garden · 109', roomNumber: '109', bars: [{ bookingId: 'SH-2026-0483', guestName: 'Aisha Hassan', startDate: '2026-11-19', endDate: '2026-11-21', color: 'gold', status: 'confirmed' }] },
    { roomLabel: 'Villa · 301', roomNumber: '301', bars: [{ bookingId: 'SH-2026-0477', guestName: 'James Mwangi', startDate: '2026-11-17', endDate: '2026-11-21', color: 'dark', status: 'in_house' }] },
  ],
  kitchenOrders: [
    // New Column
    { id: '1048', tenantId: 'tenant-starehe' as TenantId, orderNumber: '#1048', suite: 'Suite 204', relativeTime: '2 min ago', deliveryMode: 'Room delivery', items: [{ quantity: 1, name: 'Swahili grilled catch' }, { quantity: 1, name: 'Coconut rice' }], status: 'new' },
    { id: '1049', tenantId: 'tenant-starehe' as TenantId, orderNumber: '#1049', suite: 'Suite 205', relativeTime: '5 min ago', deliveryMode: 'Room delivery', items: [{ quantity: 1, name: 'Garden harvest bowl' }, { quantity: 1, name: 'Mango cooler' }], status: 'new' },
    { id: '1050', tenantId: 'tenant-starehe' as TenantId, orderNumber: '#1050', suite: 'Suite 206', relativeTime: '9 min ago', deliveryMode: 'Room delivery', items: [{ quantity: 1, name: 'Swahili grilled catch' }, { quantity: 1, name: 'Coconut rice' }], status: 'new' },
    // Preparing Column
    { id: '1051', tenantId: 'tenant-starehe' as TenantId, orderNumber: '#1051', suite: 'Suite 204', relativeTime: '12 min ago', deliveryMode: 'Room delivery', items: [{ quantity: 1, name: 'Swahili grilled catch' }, { quantity: 1, name: 'Coconut rice' }], status: 'preparing' },
    { id: '1052', tenantId: 'tenant-starehe' as TenantId, orderNumber: '#1052', suite: 'Suite 205', relativeTime: '12 min ago', deliveryMode: 'Room delivery', items: [{ quantity: 1, name: 'Garden harvest bowl' }, { quantity: 1, name: 'Mango cooler' }], status: 'preparing' },
    { id: '1053', tenantId: 'tenant-starehe' as TenantId, orderNumber: '#1053', suite: 'Suite 201', relativeTime: '14 min ago', deliveryMode: 'Room delivery', items: [{ quantity: 1, name: 'Swahili grilled catch' }, { quantity: 1, name: 'Coconut rice' }], status: 'preparing' },
    // Ready Column
    { id: '1054', tenantId: 'tenant-starehe' as TenantId, orderNumber: '#1054', suite: 'Suite 204', relativeTime: '18 min ago', deliveryMode: 'Room delivery', items: [{ quantity: 1, name: 'Swahili grilled catch' }, { quantity: 1, name: 'Coconut rice' }], status: 'ready' },
    { id: '1055', tenantId: 'tenant-starehe' as TenantId, orderNumber: '#1055', suite: 'Suite 205', relativeTime: '21 min ago', deliveryMode: 'Room delivery', items: [{ quantity: 1, name: 'Garden harvest bowl' }, { quantity: 1, name: 'Mango cooler' }], status: 'ready' },
    { id: '1056', tenantId: 'tenant-starehe' as TenantId, orderNumber: '#1056', suite: 'Suite 206', relativeTime: '25 min ago', deliveryMode: 'Room delivery', items: [{ quantity: 1, name: 'Swahili grilled catch' }, { quantity: 1, name: 'Coconut rice' }], status: 'ready' },
    // Delivered Column
    { id: '1057', tenantId: 'tenant-starehe' as TenantId, orderNumber: '#1057', suite: 'Suite 204', relativeTime: '32 min ago', deliveryMode: 'Room delivery', items: [{ quantity: 1, name: 'Swahili grilled catch' }, { quantity: 1, name: 'Coconut rice' }], status: 'delivered' },
    { id: '1058', tenantId: 'tenant-starehe' as TenantId, orderNumber: '#1058', suite: 'Suite 205', relativeTime: '45 min ago', deliveryMode: 'Room delivery', items: [{ quantity: 1, name: 'Garden harvest bowl' }, { quantity: 1, name: 'Mango cooler' }], status: 'delivered' },
    { id: '1059', tenantId: 'tenant-starehe' as TenantId, orderNumber: '#1059', suite: 'Suite 206', relativeTime: '1 hr ago', deliveryMode: 'Room delivery', items: [{ quantity: 1, name: 'Swahili grilled catch' }, { quantity: 1, name: 'Coconut rice' }], status: 'delivered' },
  ],
  menuItems: [
    { id: 'm_1', tenantId: 'tenant-starehe' as TenantId, name: 'Swahili grilled catch', category: 'Lunch', dietaryTags: ['Halal', 'Gluten-free'], price: 2400, stockStatus: 'Available' },
    { id: 'm_2', tenantId: 'tenant-starehe' as TenantId, name: 'Garden harvest bowl', category: 'Lunch', dietaryTags: ['Vegan', 'Gluten-free'], price: 1600, stockStatus: 'Available' },
    { id: 'm_3', tenantId: 'tenant-starehe' as TenantId, name: 'Coastal sharing table', category: 'Combos', dietaryTags: ['Halal', 'Serves 2'], price: 5200, stockStatus: 'Available' },
    { id: 'm_4', tenantId: 'tenant-starehe' as TenantId, name: 'Coconut pancakes', category: 'Breakfast', dietaryTags: ['Vegetarian'], price: 1200, stockStatus: 'Available' },
    { id: 'm_5', tenantId: 'tenant-starehe' as TenantId, name: 'Mango & lime cooler', category: 'Drinks', dietaryTags: ['Vegan'], price: 650, stockStatus: 'Available' },
    { id: 'm_6', tenantId: 'tenant-starehe' as TenantId, name: 'Catch of the day', category: 'Dinner', dietaryTags: ['Halal', 'Gluten-free'], price: 2800, stockStatus: 'Low stock' },
  ],
  ingredients: [
    { name: 'Reef fish', quantityRemaining: '8 portions remaining' },
    { name: 'Coconut milk', quantityRemaining: '22 liters' },
    { name: 'Quinoa', quantityRemaining: '12 kg' },
  ],
  transactions: [
    { id: 'TX-20481', tenantId: 'tenant-starehe' as TenantId, date: '13 Nov', guestName: 'Amelia Reed', method: 'Visa', methodDisplay: 'Visa •4242', amount: 97440, status: 'Paid', payoutAccount: 'KCB Bank •••• 9021' },
    { id: 'TX-20482', tenantId: 'tenant-starehe' as TenantId, date: '13 Nov', guestName: 'David Otieno', method: 'M-Pesa', methodDisplay: 'M-Pesa', amount: 76560, status: 'Paid', payoutAccount: 'KCB Bank •••• 9021' },
    { id: 'TX-20483', tenantId: 'tenant-starehe' as TenantId, date: '13 Nov', guestName: 'Amelia Reed', method: 'M-Pesa', methodDisplay: 'M-Pesa', amount: 5040, status: 'Paid', payoutAccount: 'KCB Bank •••• 9021' },
    { id: 'TX-20478', tenantId: 'tenant-starehe' as TenantId, date: '12 Nov', guestName: 'Liam Chen', method: 'PayPal', methodDisplay: 'PayPal', amount: 42000, status: 'Refunded', payoutAccount: 'KCB Bank •••• 9021' },
    { id: 'TX-20475', tenantId: 'tenant-starehe' as TenantId, date: '12 Nov', guestName: 'Sophie Williams', method: 'Apple Pay', methodDisplay: 'Apple Pay', amount: 112000, status: 'Paid', payoutAccount: 'KCB Bank •••• 9021' },
  ],
  guests: [
    { id: 'gst_1', tenantId: 'tenant-starehe' as TenantId, name: 'Amelia Reed', country: 'United Kingdom', lifetimeValue: 342800, stays: '4 stays', nextVisit: '20 Nov 2026', nextVisitDetails: 'Ocean Suite, 20–23 Nov · Celebrating an anniversary', preferences: 'feather-free pillow · No peanuts · English', segment: 'Gold member', email: 'amelia.reed@example.com', marketingConsent: true },
    { id: 'gst_2', tenantId: 'tenant-starehe' as TenantId, name: 'David Otieno', country: 'Kenya', lifetimeValue: 480000, stays: '7 stays', nextVisit: '13 Nov 2026', preferences: 'Late check-in · Halal', segment: 'Returning', email: 'david.otieno@example.com' },
    { id: 'gst_3', tenantId: 'tenant-starehe' as TenantId, name: 'Sophie Williams', country: 'United Kingdom', lifetimeValue: 180000, stays: '2 stays', nextVisit: '18 Nov 2026', preferences: 'Ocean view · Vegan', segment: 'Member', email: 'sophie.williams@example.com' },
    { id: 'gst_4', tenantId: 'tenant-starehe' as TenantId, name: 'Liam Chen', country: 'Singapore', lifetimeValue: 245000, stays: '3 stays', nextVisit: '12 Nov 2026', preferences: 'Quiet room · English', segment: 'Corporate', email: 'liam.chen@example.com' },
    { id: 'gst_5', tenantId: 'tenant-starehe' as TenantId, name: 'Aisha Hassan', country: 'Kenya', lifetimeValue: 390000, stays: '5 stays', nextVisit: '19 Nov 2026', preferences: 'Halal · Extra towels', segment: 'Gold member', email: 'aisha.hassan@example.com' },
  ],
  suppliers: [
    { id: 'sup_1', tenantId: 'tenant-starehe' as TenantId, name: 'Coast Fresh Foods', contactName: 'Asha', contactPhone: '+254 712 660 018', category: 'Produce', openPoId: 'PO-0284', openPoStatus: 'Approved', rating: '4.9 / 5' },
    { id: 'sup_2', tenantId: 'tenant-starehe' as TenantId, name: 'Diani Ocean Catch', contactName: 'Hassan', contactPhone: '+254 722 440 026', category: 'Seafood', openPoId: 'PO-0286', openPoStatus: 'Pending', rating: '4.8 / 5' },
    { id: 'sup_3', tenantId: 'tenant-starehe' as TenantId, name: 'Linen & Loom', contactName: 'Wanjiru', contactPhone: '+254 733 880 041', category: 'Linens', openPoId: 'PO-0281', openPoStatus: 'Delivered', rating: '4.7 / 5' },
  ],
  inventory: [
    { id: 'inv_1', tenantId: 'tenant-starehe' as TenantId, item: 'Reef fish', onHand: '8 portions', reorderLevel: '20 portions', status: 'Low · Reorder' },
    { id: 'inv_2', tenantId: 'tenant-starehe' as TenantId, item: 'Bath towels', onHand: '24 units', reorderLevel: '40 units', status: 'Low · Reorder' },
    { id: 'inv_3', tenantId: 'tenant-starehe' as TenantId, item: 'Coconut oil', onHand: '12 liters', reorderLevel: '10 liters', status: 'In stock' },
  ],
  staffShifts: [
    { teamMember: 'Grace · Reception', department: 'Reception', shifts: [{ day: 'MON 16', shift: 'Day off' }, { day: 'TUE 17', shift: '07:00–15:00' }, { day: 'WED 18', shift: '07:00–15:00' }, { day: 'THU 19', shift: '07:00–15:00' }, { day: 'FRI 20', shift: 'Day off' }, { day: 'SAT 21', shift: '07:00–15:00' }, { day: 'SUN 22', shift: '07:00–15:00' }] },
    { teamMember: 'Brian · Housekeeping', department: 'Housekeeping', shifts: [{ day: 'MON 16', shift: '07:00–15:00' }, { day: 'TUE 17', shift: '07:00–15:00' }, { day: 'WED 18', shift: '07:00–15:00' }, { day: 'THU 19', shift: 'Day off' }, { day: 'FRI 20', shift: '07:00–15:00' }, { day: 'SAT 21', shift: '07:00–15:00' }, { day: 'SUN 22', shift: '07:00–15:00' }] },
    { teamMember: 'Amina · Kitchen', department: 'Kitchen', shifts: [{ day: 'MON 16', shift: '07:00–15:00' }, { day: 'TUE 17', shift: '07:00–15:00' }, { day: 'WED 18', shift: 'Day off' }, { day: 'THU 19', shift: '07:00–15:00' }, { day: 'FRI 20', shift: '07:00–15:00' }, { day: 'SAT 21', shift: '07:00–15:00' }, { day: 'SUN 22', shift: 'Day off' }] },
    { teamMember: 'Peter · Maintenance', department: 'Maintenance', shifts: [{ day: 'MON 16', shift: '07:00–15:00' }, { day: 'TUE 17', shift: 'Day off' }, { day: 'WED 18', shift: '07:00–15:00' }, { day: 'THU 19', shift: '07:00–15:00' }, { day: 'FRI 20', shift: 'Day off' }, { day: 'SAT 21', shift: '07:00–15:00' }, { day: 'SUN 22', shift: '07:00–15:00' }] },
  ],
  staffRoster: [
    { id: 'stf_1', tenantId: 'tenant-starehe' as TenantId, name: 'Grace Mwangi', department: 'Reception', role: 'Manager', attendance: 'Present', monthlyPay: 85000 },
    { id: 'stf_2', tenantId: 'tenant-starehe' as TenantId, name: 'Brian Njoroge', department: 'Housekeeping', role: 'Supervisor', attendance: 'Present', monthlyPay: 52000 },
    { id: 'stf_3', tenantId: 'tenant-starehe' as TenantId, name: 'Amina Hassan', department: 'Kitchen', role: 'Head chef', attendance: 'Present', monthlyPay: 95000 },
  ],
  reports: {
    roomRevenue: 6840000,
    revPar: 21336,
    averageStayNights: 3.2,
    directBookingsPercent: 62,
    revenueByWeek: [
      { week: 'Week 1', amount: 1540000 },
      { week: 'Week 2', amount: 1980000 },
      { week: 'Week 3', amount: 1620000 },
      { week: 'Week 4', amount: 2480000, isCurrent: true },
    ],
    bookingSources: [
      { source: 'Direct', percent: 62 },
      { source: 'Online travel agents', percent: 28 },
      { source: 'Travel partners', percent: 10 },
    ],
  },
  brand: {
    propertyName: 'Starehe House',
    wordmarkText: 'starehe',
    primaryColor: '#1C1C1E',
    accentColor: '#B89B5E',
    headlineFont: 'Playfair Display',
    bodyFont: 'Inter',
    domain: 'stay.starehehouse.com',
    appearance: 'Light',
    heroHeadline: 'Somewhere you can just be.',
    heroSubtitle: 'A coastal sanctuary, shaped around you.',
    ctaText: 'Reserve a stay',
    imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
  },
};

export const MARA_SEED_DATA: TenantDataStore = {
  kpis: [
    { label: 'OCCUPANCY', value: '92%', delta: '↑ 8.4% vs last month', trend: 'up' },
    { label: 'REVENUE TODAY', value: '$4,120', delta: '↑ 15.2% vs last month', trend: 'up' },
    { label: 'AVERAGE DAILY RATE', value: '$580', delta: '↑ 2.8% vs last month', trend: 'up' },
    { label: 'DINING ORDERS', value: '14', sublabel: '2 awaiting preparation', trend: 'neutral' },
  ],
  revenueWeek: {
    caption: 'LAST 7 DAYS / $28,400',
    bars: [
      { day: 'Sat', amount: 3200 },
      { day: 'Sun', amount: 4100 },
      { day: 'Mon', amount: 3800 },
      { day: 'Tue', amount: 4500 },
      { day: 'Wed', amount: 3900 },
      { day: 'Thu', amount: 4200 },
      { day: 'Fri', amount: 4700, isCurrent: true },
    ],
  },
  happeningNow: [
    { id: 'm1', title: 'Game drive departed', subtitle: 'Safari Vehicle 3 · Hassan', timeAgo: '15m ago' },
  ],
  todayArrivals: [
    { guest: 'Sarah Jenkins', room: 'River Tent · 101', arrival: '12:30', amount: 1740, status: 'Confirmed' },
  ],
  services: [
    { id: 'srv_mara_1', tenantId: 'tenant-mara' as TenantId, name: 'Hot Air Balloon Safari', category: 'Tours', price: 450, availability: 'Daily · 05:30', visibility: 'Active', status: 'published' },
    { id: 'srv_mara_2', tenantId: 'tenant-mara' as TenantId, name: 'Bush Dinner under Stars', category: 'Dining', price: 120, availability: 'Daily · 19:30', visibility: 'Active', status: 'published' },
  ],
  rooms: [
    { roomNumber: '101', type: 'River Tent', nightlyRate: 580, status: 'Occupied', nextArrival: '25 Nov', floor: 1, wing: 'Mara River' },
  ],
  bookings: [
    { id: 'BK-MARA-001', tenantId: 'tenant-mara' as TenantId, guestName: 'Sarah Jenkins', roomTitle: 'River Tent', roomNumber: '101', checkIn: '2026-11-20', checkOut: '2026-11-23', nights: 3, adults: 2, amount: 1740, paymentStatus: 'Paid', status: 'confirmed' },
  ],
  timeline: [
    { roomLabel: 'River · 101', roomNumber: '101', bars: [{ bookingId: 'BK-MARA-001', guestName: 'Sarah Jenkins', startDate: '2026-11-20', endDate: '2026-11-23', color: 'gold', status: 'confirmed' }] },
  ],
  kitchenOrders: [
    { id: 'MARA-501', tenantId: 'tenant-mara' as TenantId, orderNumber: '#501', suite: 'Tent 101', relativeTime: '10 min ago', deliveryMode: 'Bush delivery', items: [{ quantity: 2, name: 'Savannah Steak' }], status: 'new' },
  ],
  menuItems: [
    { id: 'mm_1', tenantId: 'tenant-mara' as TenantId, name: 'Savannah Steak', category: 'Dinner', dietaryTags: ['Halal', 'Gluten-free'], price: 38, stockStatus: 'Available' },
  ],
  ingredients: [{ name: 'Aged Beef', quantityRemaining: '14 kg' }],
  transactions: [
    { id: 'TX-MARA-101', tenantId: 'tenant-mara' as TenantId, date: '13 Nov', guestName: 'Sarah Jenkins', method: 'Visa', methodDisplay: 'Visa •1111', amount: 1740, status: 'Paid' },
  ],
  guests: [
    { id: 'gst_m1', tenantId: 'tenant-mara' as TenantId, name: 'Sarah Jenkins', country: 'United States', lifetimeValue: 5220, stays: '2 stays', nextVisit: '20 Nov 2026', preferences: 'Vegetarian snacks', segment: 'Returning' },
  ],
  suppliers: [
    { id: 'sup_m1', tenantId: 'tenant-mara' as TenantId, name: 'Mara Fresh Produce', contactName: 'Kiprono', contactPhone: '+254 700 000 000', category: 'Produce', openPoId: 'PO-M01', openPoStatus: 'Approved', rating: '5.0 / 5' },
  ],
  inventory: [
    { id: 'inv_m1', tenantId: 'tenant-mara' as TenantId, item: 'Solar Lanterns', onHand: '10 units', reorderLevel: '5 units', status: 'In stock' },
  ],
  staffShifts: [
    { teamMember: 'Joseph · Head Ranger', department: 'Rangers', shifts: [{ day: 'MON 16', shift: '06:00–14:00' }] },
  ],
  staffRoster: [
    { id: 'stf_m1', tenantId: 'tenant-mara' as TenantId, name: 'Joseph ole Nkaru', department: 'Rangers', role: 'Chief Guide', attendance: 'Present', monthlyPay: 1200 },
  ],
  reports: {
    roomRevenue: 48000,
    revPar: 533,
    averageStayNights: 2.8,
    directBookingsPercent: 75,
    revenueByWeek: [{ week: 'Week 1', amount: 12000, isCurrent: true }],
    bookingSources: [{ source: 'Direct', percent: 75 }, { source: 'Safari Agents', percent: 25 }],
  },
  brand: {
    propertyName: 'Mara Haven',
    wordmarkText: 'mara',
    primaryColor: '#2B3A2C',
    accentColor: '#D99B4B',
    headlineFont: 'Playfair Display',
    bodyFont: 'Inter',
    domain: 'stay.marahaven.com',
    appearance: 'Light',
    heroHeadline: 'Untamed luxury in the wild.',
    heroSubtitle: 'Where nature and comfort converge.',
    ctaText: 'Discover the wild',
    imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
  },
};
