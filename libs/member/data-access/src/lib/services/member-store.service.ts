import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { ApiService, apiRequest, OpenAPI, stayHeaders } from '@org/shared-api-client';
import { AuthService, SessionResetService } from '@org/shared-auth';
import { TenantConfigService } from '@org/shared-tenant';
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

const staysUrl = '/api/v1/member/bookings';

interface LinkedStay {
  id: string;
  reference: string;
  version: number;
  roomNumber: string;
  roomTitle: string;
  roomSlug: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  totalMinor: number;
  status: 'checked_in' | 'checked_out';
}

interface StayPage {
  items: LinkedStay[];
  nextCursor: string | null;
}

function linkedBooking(stay: LinkedStay): MemberBooking {
  const guests = stay.adults + stay.children;
  return {
    id: stay.id, reference: stay.reference, roomNumber: stay.roomNumber, version: stay.version,
    roomTitle: stay.roomTitle, roomSlug: stay.roomSlug, status: stay.status,
    datesDisplay: `${stay.checkIn} – ${stay.checkOut}`, nights: stay.nights,
    guests: `${guests} ${guests === 1 ? 'guest' : 'guests'}`,
    totalAmount: stay.totalMinor / 100, isUpcoming: false, daysUntilStay: 0,
    imageUrl: '', freeCancellationUntil: '',
  };
}

const EMPTY_PROFILE: MemberProfile = {
  id: '',
  firstName: '',
  lastName: '',
  email: '',
  pillowPreference: '',
  dietaryNeeds: '',
  preferredLanguage: 'English',
  communication: 'Email',
  rememberPreferences: false,
  notifyBookingsOrders: true,
  sendOccasionalOffers: false,
  tier: 'Member',
  tierId: 'member',
  points: 0,
  nextTierPoints: 1000,
  pointsToNextTier: 1000,
  memberSince: '',
  referralCode: '',
};

@Injectable({ providedIn: 'root' })
export class MemberStoreService {
  private readonly authService = inject(AuthService, { optional: true });
  private readonly sessionReset = inject(SessionResetService, { optional: true });

  // Signals — initialized empty; populated solely from backend APIs
  readonly profile = signal<MemberProfile>(EMPTY_PROFILE);
  readonly bookings = signal<MemberBooking[]>([]);
  private stayRequest = 0;
  private staySession = 0;
  private stayOwner = '';
  readonly orders = signal<MemberOrder[]>([]);
  readonly rewards = signal<MemberReward[]>([]);
  readonly pointsJourney = signal<PointsHistoryItem[]>([]);
  readonly invoices = signal<MemberInvoice[]>([]);
  readonly paymentMethods = signal<SavedPaymentMethod[]>([]);
  readonly favorites = signal<SavedFavoriteItem[]>([]);
  readonly notifications = signal<MemberNotificationItem[]>([]);
  readonly supportTickets = signal<SupportTicketItem[]>([]);

  // Computeds
  readonly upcomingBooking = computed(() =>
    this.bookings().find((b) => b.isUpcoming && b.status === 'confirmed'),
  );

  readonly lastStay = computed(() =>
    this.bookings().find((b) => b.lastStay || b.status === 'past' || b.status === 'checked_out'),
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

  private readonly tenantConfig = inject(TenantConfigService, { optional: true });

  constructor() {
    if (this.sessionReset) {
      this.sessionReset.registerResetHandler('member-store', () => {
        this.resetState();
      });
    }

    if (this.authService) {
      effect(() => {
        const activeTenantId = this.tenantConfig?.tenantId();
        this.ensureStayOwner();
        if (this.authService?.isAuthenticated() && (activeTenantId || !this.tenantConfig)) {
          this.loadFromApi().catch(() => {});
        }
      });
    } else {
      this.loadFromApi().catch(() => {});
    }
  }

  private clearStays(): void {
    this.staySession++;
    this.stayRequest++;
    this.bookings.set([]);
  }

  private ensureStayOwner(): void {
    const owner = `${this.tenantConfig?.tenantId()}:${this.authService?.currentUser()?.id}`;
    if (owner !== this.stayOwner) {
      this.stayOwner = owner;
      this.clearStays();
    }
  }

  async loadBookings(): Promise<void> {
    this.ensureStayOwner();
    const request = ++this.stayRequest;
    const bookings: MemberBooking[] = [];
    let cursor: string | null = null;
    do {
      const page: StayPage = await apiRequest<StayPage>(OpenAPI, {
        method: 'GET', url: staysUrl, query: { cursor, limit: 100 },
      });
      if (request !== this.stayRequest) return;
      bookings.push(...page.items.map(linkedBooking));
      cursor = page.nextCursor;
    } while (cursor);
    this.bookings.set(bookings);
  }

  async linkStay(code: string): Promise<void> {
    this.ensureStayOwner();
    const session = this.staySession;
    const saved = await apiRequest<LinkedStay>(OpenAPI, {
      method: 'POST', url: `${staysUrl}/link`, body: { code: code.trim() }, mediaType: 'application/json',
    });
    if (session !== this.staySession) throw new Error('Your session changed.');
    this.stayRequest++;
    this.bookings.update(rows => [linkedBooking(saved), ...rows.filter(b => b.id !== saved.id)]);
  }

  async checkOut(booking: MemberBooking): Promise<void> {
    this.ensureStayOwner();
    if (booking.status !== 'checked_in' || !this.bookings().some(b => b.id === booking.id)) {
      throw new Error('Refresh bookings before checking out.');
    }
    const session = this.staySession;
    const saved = await apiRequest<LinkedStay>(OpenAPI, {
      method: 'POST', url: `${staysUrl}/{id}/check-out`, path: { id: booking.id },
      headers: stayHeaders(booking.version),
    });
    if (session !== this.staySession || saved.id !== booking.id || saved.status !== 'checked_out') {
      throw new Error('Refresh bookings to check the status of your stay.');
    }
    this.stayRequest++;
    this.bookings.update(rows => rows.map(b => b.id === saved.id ? linkedBooking(saved) : b));
  }

  async loadFromApi(): Promise<void> {
    try {
      const [profileRes, referralRes, consentRes, favoritesRes, notifsRes] =
        await Promise.allSettled([
          ApiService.apiV1MemberProfileRetrieve(),
          ApiService.apiV1MemberReferralRetrieve(),
          ApiService.apiV1MemberConsentRetrieve(),
          ApiService.apiV1MemberFavoritesList(),
          ApiService.apiV1MemberNotificationsList(),
        ]);

      if (profileRes.status === 'fulfilled' && profileRes.value) {
        const p: any = profileRes.value;
        const prefs = p.preferences || {};
        this.profile.update((prev) => ({
          ...prev,
          id: p.id || prev.id,
          firstName: p.firstName ?? prev.firstName,
          lastName: p.lastName ?? prev.lastName,
          email: p.email || prev.email,
          pillowPreference: prefs.pillow || p.pillowPreference || prev.pillowPreference,
          dietaryNeeds: Array.isArray(prefs.dietary)
            ? prefs.dietary.join(', ')
            : p.dietaryRestrictions || prev.dietaryNeeds,
          preferredLanguage: prefs.newspaper || p.preferredLanguage || prev.preferredLanguage,
          communication: prefs.specialRequests || prev.communication,
          points: p.pointsBalance ?? prev.points,
          tier: p.tier || prev.tier,
        }));
      }

      if (referralRes.status === 'fulfilled' && referralRes.value) {
        const r = referralRes.value;
        this.profile.update((prev) => ({
          ...prev,
          referralCode: r.referralCode || prev.referralCode,
        }));
      }

      if (consentRes.status === 'fulfilled' && consentRes.value) {
        const c: any = consentRes.value;
        this.profile.update((prev) => ({
          ...prev,
          sendOccasionalOffers: c.marketingEmail ?? c.marketingConsent ?? prev.sendOccasionalOffers,
          notifyBookingsOrders: c.transactionalNotifications ?? prev.notifyBookingsOrders,
        }));
      }

      if (favoritesRes.status === 'fulfilled' && favoritesRes.value) {
        const favList: any = favoritesRes.value;
        const results = Array.isArray(favList) ? favList : favList.results || [];
        const mapped: SavedFavoriteItem[] = results.map((f: any) => ({
          id: f.id,
          category: (f.category || (f.itemType === 'room' ? 'stays' : 'experiences')) as any,
          title: f.title || f.itemId || '',
          subtitle: f.subtitle || f.metadata?.subtitle || '',
          imageUrl: f.imageUrl || f.metadata?.imageUrl || '',
          rate: f.rate || f.metadata?.rate || '',
          link: f.link || f.metadata?.link || (f.itemId ? `/stay/${f.itemId}` : '/stay'),
        }));
        this.favorites.set(mapped);
      }

      if (notifsRes.status === 'fulfilled' && notifsRes.value) {
        const nList: any = notifsRes.value;
        const results = Array.isArray(nList) ? nList : nList.results || [];
        const mapped: MemberNotificationItem[] = results.map((n: any) => ({
          id: n.id,
          title: n.title || '',
          message: n.message || '',
          timeAgo: n.createdAt ? new Date(n.createdAt).toLocaleDateString() : '',
          read: Boolean(n.isRead),
          type: (n.notificationType || n.category || 'booking') as any,
        }));
        this.notifications.set(mapped);
      }
    } catch {
      // Leave state cleanly reflecting what was fetched
    }
  }

  updateProfile(partial: Partial<MemberProfile>): void {
    this.profile.update((prev) => ({ ...prev, ...partial }));
    const preferences: any = {};
    if (partial.pillowPreference) {
      preferences.pillow = partial.pillowPreference.toLowerCase();
    }
    if (partial.dietaryNeeds !== undefined) {
      preferences.dietary = partial.dietaryNeeds
        ? partial.dietaryNeeds.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    }
    if (partial.preferredLanguage) {
      preferences.newspaper = partial.preferredLanguage;
    }
    if (partial.communication) {
      preferences.specialRequests = partial.communication;
    }
    ApiService.apiV1MemberProfilePartialUpdate({
      firstName: partial.firstName,
      lastName: partial.lastName,
      preferences,
    }).catch(() => {});
  }

  cancelBooking(id: string): void {
    this.bookings.update((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' as const, isUpcoming: false } : b)),
    );
  }

  modifyBooking(id: string, _notes?: string): void {
    this.notifications.update((prev) => [
      {
        id: `notif_${Date.now()}`,
        title: 'Modification requested',
        message: `Your request for booking ${id} has been recorded.`,
        timeAgo: 'Just now',
        read: false,
        type: 'booking',
      },
      ...prev,
    ]);
  }

  reorderItem(_orderId: string): void {
    // Reorder flows must be initiated via the live dining checkout API
  }

  redeemReward(rewardId: string): boolean {
    const reward = this.rewards().find((r) => r.id === rewardId);
    const prof = this.profile();
    if (!reward || prof.points < reward.pointsCost) return false;

    const newPoints = prof.points - reward.pointsCost;
    const pointsToNext = Math.max(0, prof.nextTierPoints - newPoints);

    this.profile.update((p) => ({
      ...p,
      points: newPoints,
      pointsToNextTier: pointsToNext,
    }));

    return true;
  }

  addSavedPaymentMethod(method: SavedPaymentMethod): void {
    this.paymentMethods.update((prev) => [...prev, method]);
  }

  removeFavorite(id: string): void {
    this.favorites.update((prev) => prev.filter((f) => f.id !== id));
    ApiService.apiV1MemberFavoritesDestroy(id).catch(() => {});
  }

  addTicketMessage(ticketId: string, text: string): void {
    const trimmed = text.trim();
    if (!trimmed) return;

    const newMsg = {
      id: `msg_${Date.now()}`,
      sender: 'member' as const,
      senderName: `${this.profile().firstName} ${this.profile().lastName}`.trim() || 'Member',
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
  }

  createTicket(subject: string, initialMessage: string): void {
    const id = `Ticket #${Date.now()}`;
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
          senderName: `${this.profile().firstName} ${this.profile().lastName}`.trim() || 'Member',
          text: initialMessage.trim(),
          timestamp: 'Just now',
        },
      ],
    };

    this.supportTickets.update((prev) => [newTicket, ...prev]);
  }

  markAllNotificationsRead(): void {
    const unread = this.notifications().filter((n) => !n.read);
    this.notifications.update((prev) => prev.map((n) => ({ ...n, read: true })));
    for (const n of unread) {
      ApiService.apiV1MemberNotificationsReadPartialUpdate(n.id).catch(() => {});
    }
  }

  resetState(): void {
    this.profile.set(EMPTY_PROFILE);
    this.clearStays();
    this.orders.set([]);
    this.rewards.set([]);
    this.pointsJourney.set([]);
    this.invoices.set([]);
    this.paymentMethods.set([]);
    this.favorites.set([]);
    this.notifications.set([]);
    this.supportTickets.set([]);
  }
}
