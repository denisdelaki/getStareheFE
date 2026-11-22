import { Injectable, computed, inject, signal } from '@angular/core';
import { SessionResetService } from '@org/shared-auth';
import {
  MemberBooking,
  MemberInvoice,
  MemberNotificationItem,
  MemberOrder,
  MemberProfile,
  MemberReward,
  PointsHistoryItem,
  SavedFavoriteItem,
  SavedPaymentMethod,
  SupportTicketItem,
} from '../models/member.models';

const INITIAL_PROFILE: MemberProfile = {
  id: 'usr_amelia_reed',
  firstName: 'Amelia',
  lastName: 'Reed',
  email: 'amelia.reed@example.com',
  pillowPreference: 'Feather-free',
  dietaryNeeds: 'No peanuts',
  preferredLanguage: 'English',
  communication: 'Email & WhatsApp',
  rememberPreferences: true,
  notifyBookingsOrders: true,
  sendOccasionalOffers: false,
  tier: 'Gold member',
  tierId: 'gold',
  points: 7500,
  nextTierPoints: 10000,
  pointsToNextTier: 2500,
  memberSince: 'July 2024',
  referralCode: 'AMELIA25',
};

const INITIAL_BOOKINGS: MemberBooking[] = [
  {
    id: 'SH-2026-0482',
    roomTitle: 'The Ocean Suite',
    roomSlug: 'ocean-suite',
    imageUrl:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    datesDisplay: '20–23 Nov 2026',
    nights: 3,
    guests: '2 adults',
    totalAmount: 97440,
    status: 'confirmed',
    freeCancellationUntil: '17 Nov',
    daysUntilStay: 7,
    isUpcoming: true,
  },
  {
    id: 'SH-2026-0176',
    roomTitle: 'The Garden Retreat',
    roomSlug: 'garden-retreat',
    imageUrl:
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
    datesDisplay: '12–15 Jul 2026',
    nights: 3,
    guests: '2 adults',
    totalAmount: 76560,
    status: 'past',
    freeCancellationUntil: '9 Jul',
    daysUntilStay: 0,
    isUpcoming: false,
    lastStay: true,
  },
];

const INITIAL_ORDERS: MemberOrder[] = [
  {
    id: 'SH-1048',
    roomNumber: 'Suite 204',
    status: 'preparing',
    statusStep: 2, // 1: Received, 2: Preparing, 3: On the way, 4: Delivered
    estimatedArrival: 'Arriving in 15–20 minutes · Suite 204',
    itemsSummary: 'Swahili grilled catch × 1 · Garden harvest bowl × 1',
    totalAmount: 5040,
    paymentMethod: 'M-Pesa',
    orderDate: '13 Nov 2026',
  },
  {
    id: 'SH-1022',
    roomNumber: 'Suite 204',
    status: 'delivered',
    statusStep: 4,
    estimatedArrival: 'Delivered',
    itemsSummary: 'Coastal breakfast for two',
    historicalDescription: 'Coastal breakfast for two',
    totalAmount: 3480,
    paymentMethod: 'Room charge',
    orderDate: '10 Nov 2026',
  },
];

const INITIAL_REWARDS: MemberReward[] = [
  {
    id: 'rew_spa',
    title: 'Redeem a spa ritual',
    pointsCost: 5000,
    canRedeem: true,
  },
  {
    id: 'rew_dhow',
    title: 'Sunset dhow for two',
    pointsCost: 7000,
    canRedeem: true,
  },
  {
    id: 'rew_room',
    title: 'A room on us',
    pointsCost: 12000,
    canRedeem: false,
  },
];

const INITIAL_POINTS_JOURNEY: PointsHistoryItem[] = [
  {
    date: '12 Jul',
    description: 'Stay at Starehe House',
    pointsDelta: 2200,
  },
  {
    date: '09 Nov',
    description: 'Referral · Sophie W.',
    pointsDelta: 1000,
  },
];

const INITIAL_INVOICES: MemberInvoice[] = [
  {
    date: '13 Nov 2026',
    description: 'Ocean Suite · SH-2026-0482',
    amount: 97440,
    status: 'Paid',
  },
  {
    date: '13 Nov 2026',
    description: 'Dining · SH-1048',
    amount: 5040,
    status: 'Paid',
  },
  {
    date: '12 Jul 2026',
    description: 'Garden Retreat · SH-2026-0176',
    amount: 76560,
    status: 'Paid',
  },
];

const INITIAL_PAYMENT_METHODS: SavedPaymentMethod[] = [
  {
    id: 'pm_visa_4242',
    brand: 'VISA',
    last4: '4242',
    expires: '11/29',
    isDefault: true,
  },
];

const INITIAL_FAVORITES: SavedFavoriteItem[] = [
  {
    id: 'fav_ocean',
    category: 'stays',
    title: 'The Ocean Suite',
    subtitle: 'King bed · Ocean front · 60 m²',
    imageUrl:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    rate: 'KES 28,000 / night',
    link: '/stay/the-ocean-suite',
  },
  {
    id: 'fav_dhow',
    category: 'experiences',
    title: 'Sunset Dhow Sailing',
    subtitle: 'Private sail with coastal sundowners · 2.5 hrs',
    imageUrl:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    rate: 'KES 14,000 / couple',
    link: '/experiences/sunset-dhow-sailing',
  },
  {
    id: 'fav_comp',
    category: 'comparisons',
    title: 'Ocean Suite vs Garden Retreat',
    subtitle: 'Differences highlighted · 60 m² vs 45 m²',
    imageUrl:
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
    link: '/compare',
  },
];

const INITIAL_NOTIFICATIONS: MemberNotificationItem[] = [
  {
    id: 'notif_1',
    title: 'Your stay is confirmed',
    message: 'The Ocean Suite reservation is secured for 20–23 Nov 2026.',
    timeAgo: 'Just now',
    read: false,
    type: 'booking',
  },
  {
    id: 'notif_2',
    title: 'Kitchen update: Order SH-1048',
    message: 'Chef has started preparing your Swahili grilled catch.',
    timeAgo: '2 min ago',
    read: false,
    type: 'order',
  },
  {
    id: 'notif_3',
    title: 'Points earned',
    message: '+1,000 points credited from referral Sophie W.',
    timeAgo: 'Yesterday',
    read: true,
    type: 'loyalty',
  },
];

const INITIAL_SUPPORT_TICKETS: SupportTicketItem[] = [
  {
    id: 'Ticket #208',
    subject: 'Special preference: Extra feather-free pillows',
    status: 'in_progress',
    lastUpdated: '10 min ago',
    snippet: 'Housekeeping has noted your suite request for 20 Nov.',
    messages: [
      {
        id: 'msg_1',
        sender: 'member',
        senderName: 'Amelia Reed',
        text: 'Good afternoon. I noticed my stay is coming up on 20 November in the Ocean Suite. Could we please ensure all pillows in the suite are hypoallergenic and feather-free? Thank you.',
        timestamp: 'Today at 2:14 PM',
      },
      {
        id: 'msg_2',
        sender: 'concierge',
        senderName: 'Starehe Housekeeping',
        text: 'Jambo Amelia, absolutely! We have noted this in your guest profile. Our team will prepare your suite with four organic microfiber feather-free pillows prior to your arrival.',
        timestamp: 'Today at 2:20 PM',
      },
      {
        id: 'msg_3',
        sender: 'concierge',
        senderName: 'Concierge Desk',
        text: 'Housekeeping has confirmed the request for Suite 204. Please let us know if you need any other personalized arrangements before your journey.',
        timestamp: '10 min ago',
      },
    ],
  },
];

@Injectable({ providedIn: 'root' })
export class MemberStoreService {
  private readonly sessionReset = inject(SessionResetService, { optional: true });

  // Signals
  readonly profile = signal<MemberProfile>(INITIAL_PROFILE);
  readonly bookings = signal<MemberBooking[]>(INITIAL_BOOKINGS);
  readonly orders = signal<MemberOrder[]>(INITIAL_ORDERS);
  readonly rewards = signal<MemberReward[]>(INITIAL_REWARDS);
  readonly pointsJourney = signal<PointsHistoryItem[]>(INITIAL_POINTS_JOURNEY);
  readonly invoices = signal<MemberInvoice[]>(INITIAL_INVOICES);
  readonly paymentMethods = signal<SavedPaymentMethod[]>(INITIAL_PAYMENT_METHODS);
  readonly favorites = signal<SavedFavoriteItem[]>(INITIAL_FAVORITES);
  readonly notifications = signal<MemberNotificationItem[]>(INITIAL_NOTIFICATIONS);
  readonly supportTickets = signal<SupportTicketItem[]>(INITIAL_SUPPORT_TICKETS);

  // Computeds
  readonly upcomingBooking = computed(() =>
    this.bookings().find((b) => b.isUpcoming && b.status === 'confirmed'),
  );

  readonly lastStay = computed(() =>
    this.bookings().find((b) => b.lastStay || b.status === 'past'),
  );

  readonly activeOrder = computed(() =>
    this.orders().find((o) => o.status !== 'delivered'),
  );

  readonly pastOrders = computed(() =>
    this.orders().filter((o) => o.status === 'delivered'),
  );

  readonly unreadNotificationsCount = computed(
    () => this.notifications().filter((n) => !n.read).length,
  );

  constructor() {
    if (this.sessionReset) {
      this.sessionReset.registerResetHandler('member-store', () => {
        this.resetState();
      });
    }
  }

  updateProfile(partial: Partial<MemberProfile>): void {
    this.profile.update((prev) => ({ ...prev, ...partial }));
  }

  cancelBooking(id: string): void {
    this.bookings.update((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' as const, isUpcoming: false } : b)),
    );
  }

  modifyBooking(id: string, notes?: string): void {
    // Add notification / ticket for modification
    this.notifications.update((prev) => [
      {
        id: `notif_${Date.now()}`,
        title: 'Modification requested',
        message: `Your concierge was notified of your booking change request for ${id}.`,
        timeAgo: 'Just now',
        read: false,
        type: 'booking',
      },
      ...prev,
    ]);
  }

  reorderItem(orderId: string): void {
    const historical = this.orders().find((o) => o.id === orderId);
    if (!historical) return;

    const newOrder: MemberOrder = {
      id: `SH-${Math.floor(1000 + Math.random() * 9000)}`,
      roomNumber: 'Suite 204',
      status: 'received',
      statusStep: 1,
      estimatedArrival: 'Arriving in 20–25 minutes · Suite 204',
      itemsSummary: historical.itemsSummary,
      totalAmount: historical.totalAmount,
      paymentMethod: 'Room charge',
      orderDate: 'Today',
    };

    this.orders.update((prev) => [newOrder, ...prev]);
  }

  redeemReward(rewardId: string): boolean {
    const reward = this.rewards().find((r) => r.id === rewardId);
    const prof = this.profile();
    if (!reward || prof.points < reward.pointsCost) return false;

    const newPoints = prof.points - reward.pointsCost;
    const pointsToPlatinum = Math.max(0, prof.nextTierPoints - newPoints);

    this.profile.update((p) => ({
      ...p,
      points: newPoints,
      pointsToNextTier: pointsToPlatinum,
    }));

    this.pointsJourney.update((prev) => [
      {
        date: 'Today',
        description: `Redeemed: ${reward.title}`,
        pointsDelta: -reward.pointsCost,
      },
      ...prev,
    ]);

    this.notifications.update((prev) => [
      {
        id: `notif_${Date.now()}`,
        title: 'Reward redeemed',
        message: `You successfully redeemed ${reward.title}. Your voucher is ready.`,
        timeAgo: 'Just now',
        read: false,
        type: 'loyalty',
      },
      ...prev,
    ]);

    return true;
  }

  addSavedPaymentMethod(method: SavedPaymentMethod): void {
    this.paymentMethods.update((prev) => [...prev, method]);
  }

  removeFavorite(id: string): void {
    this.favorites.update((prev) => prev.filter((f) => f.id !== id));
  }

  addTicketMessage(ticketId: string, text: string): void {
    const trimmed = text.trim();
    if (!trimmed) return;

    const newMsg = {
      id: `msg_${Date.now()}`,
      sender: 'member' as const,
      senderName: this.profile().firstName + ' ' + this.profile().lastName,
      text: trimmed,
      timestamp: 'Just now',
    };

    this.supportTickets.update((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              lastUpdated: 'Just now',
              snippet: trimmed,
              messages: [...t.messages, newMsg],
            }
          : t,
      ),
    );

    // Auto-respond from concierge after brief pause
    setTimeout(() => {
      const autoReply = {
        id: `msg_reply_${Date.now()}`,
        sender: 'concierge' as const,
        senderName: 'Starehe Concierge',
        text: 'Thank you, Amelia. We have updated your reservation notes with this detail. Is there anything else we can arrange for you?',
        timestamp: 'Just now',
      };
      this.supportTickets.update((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                lastUpdated: 'Just now',
                messages: [...t.messages, autoReply],
              }
            : t,
        ),
      );
    }, 1200);
  }

  createTicket(subject: string, initialMessage: string): void {
    const id = `Ticket #${Math.floor(200 + Math.random() * 800)}`;
    const newTicket = {
      id,
      subject: subject.trim() || 'General Inquiry',
      status: 'in_progress' as const,
      lastUpdated: 'Just now',
      snippet: initialMessage.trim() || 'New request opened',
      messages: [
        {
          id: `msg_${Date.now()}`,
          sender: 'member' as const,
          senderName: this.profile().firstName + ' ' + this.profile().lastName,
          text: initialMessage.trim(),
          timestamp: 'Just now',
        },
        {
          id: `msg_ack_${Date.now()}`,
          sender: 'concierge' as const,
          senderName: 'Starehe Concierge Team',
          text: 'Karibu Amelia! Your request has been received by our on-duty team. We are tending to it immediately.',
          timestamp: 'Just now',
        },
      ],
    };

    this.supportTickets.update((prev) => [newTicket, ...prev]);
  }

  markAllNotificationsRead(): void {
    this.notifications.update((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  resetState(): void {
    this.profile.set(INITIAL_PROFILE);
    this.bookings.set(INITIAL_BOOKINGS);
    this.orders.set(INITIAL_ORDERS);
    this.rewards.set(INITIAL_REWARDS);
    this.pointsJourney.set(INITIAL_POINTS_JOURNEY);
    this.invoices.set(INITIAL_INVOICES);
    this.paymentMethods.set(INITIAL_PAYMENT_METHODS);
    this.favorites.set(INITIAL_FAVORITES);
    this.notifications.set(INITIAL_NOTIFICATIONS);
    this.supportTickets.set(INITIAL_SUPPORT_TICKETS);
  }
}
