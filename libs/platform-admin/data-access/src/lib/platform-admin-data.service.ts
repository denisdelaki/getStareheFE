import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { ApiService } from '@org/shared-api-client';
import { PlatformAuthService } from '@org/shared-auth';
import type {
  OnboardingDraftRecord,
  PlatformOverviewKpis,
  PlatformPlanRecord,
  PlatformTenantRecord,
  SupportConversationRecord,
  TenantLifecycleStatus,
} from '@org/shared-types';

@Injectable({
  providedIn: 'root',
})
export class PlatformAdminDataService {
  private readonly platformAuth = inject(PlatformAuthService);

  private readonly _overview = signal<PlatformOverviewKpis>({
    activeTenants: 0,
    onboardingThisWeek: 0,
    mrrDisplay: '$0',
    mrrDelta: '',
    monthlyBookings: '0',
    uptimePercent: 100,
    totalHotels: 0,
    totalCountries: 0,
  });
  private readonly _tenants = signal<PlatformTenantRecord[]>([]);
  private readonly _plans = signal<PlatformPlanRecord[]>([]);
  private readonly _supportConversations = signal<SupportConversationRecord[]>([]);
  private readonly drafts = new Map<string, OnboardingDraftRecord>();

  // Filters
  readonly searchQuery = signal<string>('');
  readonly selectedStatus = signal<string>('all');
  readonly selectedPlan = signal<string>('all');
  readonly selectedCountry = signal<string>('all');
  readonly selectedType = signal<string>('all'); // 'all' | 'lodging' | 'dining-only'

  // Readonly accessors
  readonly overview = this._overview.asReadonly();
  readonly tenants = this._tenants.asReadonly();
  readonly plans = this._plans.asReadonly();
  readonly supportConversations = this._supportConversations.asReadonly();

  readonly filteredTenants = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const st = this.selectedStatus();
    const pl = this.selectedPlan().toLowerCase();
    const co = this.selectedCountry().toLowerCase();
    const tp = this.selectedType();

    return this._tenants().filter((t) => {
      const matchQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.subdomain.toLowerCase().includes(q) ||
        t.country.toLowerCase().includes(q) ||
        t.propertyType.toLowerCase().includes(q);

      const matchStatus = st === 'all' || t.status === st;
      const matchPlan = pl === 'all' || t.plan.toLowerCase() === pl;
      const matchCountry = co === 'all' || t.country.toLowerCase() === co;
      const matchType =
        tp === 'all' ||
        (tp === 'dining-only' && t.isDiningOnly) ||
        (tp === 'lodging' && !t.isDiningOnly);

      return matchQuery && matchStatus && matchPlan && matchCountry && matchType;
    });
  });

  constructor() {
    effect(() => {
      if (this.platformAuth.isAuthenticated()) {
        this.loadFromApi().catch(() => {});
      }
    });
  }

  async loadFromApi(): Promise<void> {
    try {
      const [tenantsRes, plansRes] = await Promise.allSettled([
        ApiService.apiV1PlatformTenantsList(),
        ApiService.apiV1PlatformPlansList(),
      ]);

      let loadedTenants: PlatformTenantRecord[] = [];
      if (tenantsRes.status === 'fulfilled' && tenantsRes.value) {
        const raw: any = tenantsRes.value;
        const list = Array.isArray(raw) ? raw : raw.results || [];
        loadedTenants = list.map((t: any) => ({
          id: t.id,
          name: t.name || '',
          subdomain: t.subdomain || t.slug || '',
          country: t.country || '',
          propertyType: t.propertyType || 'Boutique hotel',
          isDiningOnly: Boolean(t.isDiningOnly),
          roomsCount: Number(t.roomsCount ?? t.roomCount ?? 0),
          tablesCount: Number(t.tablesCount ?? 0),
          seatingCapacity: Number(t.seatingCapacity ?? 0),
          plan: (t.plan ? t.plan.charAt(0).toUpperCase() + t.plan.slice(1) : 'Growth') as PlatformTenantRecord['plan'],
          planPriceDisplay: t.priceDisplay || t.planPriceDisplay || '',
          usageDisplay: t.usageDisplay || '',
          featuresDisplay: Array.isArray(t.features) ? t.features.join(', ') : '',
          features: Array.isArray(t.features) ? t.features : [],
          status: (t.status || 'active') as TenantLifecycleStatus,
          bookingsCount: Number(t.bookingsCount ?? t.activeBookings ?? 0),
          diningOrdersCount: Number(t.diningOrdersCount ?? 0),
          ownerEmail: t.ownerEmail || '',
          createdAt: t.createdAt || '',
        }));
        this._tenants.set(loadedTenants);
      }

      if (plansRes.status === 'fulfilled' && plansRes.value) {
        const raw: any = plansRes.value;
        const list = Array.isArray(raw) ? raw : raw.results || [];
        const mappedPlans: PlatformPlanRecord[] = list.map((p: any) => {
          const priceMinorUnits = Number(p.monthlyPriceMinor ?? 0);
          const monthly = Math.round(priceMinorUnits / 100);
          const currency = p.currency || 'USD';
          const prefix = currency === 'USD' ? '$' : `${currency} `;
          return {
            id: (p.slug || p.id || 'growth') as PlatformPlanRecord['id'],
            name: p.name || '',
            priceMinorUnits,
            priceMonthlyFormatted: `${prefix}${monthly.toLocaleString()} / month`,
            compactMonthlyPrice: `${prefix}${monthly.toLocaleString()}/mo`,
            maxRooms: Number(p.maxRooms ?? 0),
            includedFeatures: Array.isArray(p.features) ? p.features : [],
            description: p.description || '',
          };
        });
        this._plans.set(mappedPlans);
      }

      const active = loadedTenants.filter((t) => t.status === 'active').length;
      const totalCountries = new Set(loadedTenants.map((t) => t.country).filter(Boolean)).size;
      const totalBookings = loadedTenants.reduce((sum, t) => sum + (t.bookingsCount || 0), 0);

      this._overview.set({
        activeTenants: active,
        onboardingThisWeek: loadedTenants.filter((t) => t.status === 'onboarding').length,
        mrrDisplay: '$0',
        mrrDelta: '',
        monthlyBookings: totalBookings.toLocaleString(),
        uptimePercent: 100,
        totalHotels: loadedTenants.length,
        totalCountries,
      });
    } catch {
      // Keep state on error
    }
  }

  refresh(): void {
    this.loadFromApi().catch(() => {});
  }

  updateTenantStatus(tenantId: string, nextStatus: TenantLifecycleStatus, reason: string): void {
    const prev = this._tenants().find((t) => t.id === tenantId);
    this._tenants.update((tenants) =>
      tenants.map((t) => (t.id === tenantId ? { ...t, status: nextStatus } : t))
    );
    ApiService.apiV1PlatformTenantsStatusPartialUpdate(tenantId, {
      status: nextStatus as any,
      reason,
    } as any)
      .then(() => this.refresh())
      .catch(() => {});
    this.platformAuth.logAuditEvent({
      action: `tenant:status:${nextStatus}`,
      targetTenantId: tenantId,
      reason,
      before: { status: prev?.status },
      after: { status: nextStatus },
    });
  }

  updateTenantPlan(tenantId: string, nextPlan: 'Starter' | 'Growth' | 'Luxury', reason: string): void {
    const prev = this._tenants().find((t) => t.id === tenantId);
    this._tenants.update((tenants) =>
      tenants.map((t) => (t.id === tenantId ? { ...t, plan: nextPlan } : t))
    );
    this.platformAuth.logAuditEvent({
      action: 'tenant:plan:update',
      targetTenantId: tenantId,
      reason,
      before: { plan: prev?.plan },
      after: { plan: nextPlan },
    });
  }

  updateTenantFeatures(tenantId: string, features: string[], reason: string): void {
    const prev = this._tenants().find((t) => t.id === tenantId);
    this._tenants.update((tenants) =>
      tenants.map((t) => (t.id === tenantId ? { ...t, features } : t))
    );
    this.platformAuth.logAuditEvent({
      action: 'tenant:features:update',
      targetTenantId: tenantId,
      reason,
      before: { features: prev?.features },
      after: { features },
    });
  }

  checkSubdomain(subdomain: string): { available: boolean; reason?: string } {
    const sub = subdomain.trim().toLowerCase();
    const exists = this._tenants().some((t) => t.subdomain.toLowerCase() === sub);
    return { available: !exists, reason: exists ? 'Subdomain is already taken' : undefined };
  }

  saveDraft(draft: Partial<OnboardingDraftRecord>): OnboardingDraftRecord {
    const id = draft.id || `draft_${Date.now()}`;
    const full: OnboardingDraftRecord = {
      id,
      step: draft.step || 1,
      hotelName: draft.hotelName || '',
      propertyType: draft.propertyType || 'Boutique hotel',
      country: draft.country || '',
      numberOfRooms: draft.numberOfRooms || 0,
      numberOfTables: draft.numberOfTables || 0,
      seatingCapacity: draft.seatingCapacity || 0,
      isDiningOnly: draft.isDiningOnly ?? false,
      ownerEmail: draft.ownerEmail || '',
      subdomain: draft.subdomain || '',
      plan: draft.plan || 'Growth',
      features: draft.features || [],
      brand: draft.brand,
      updatedAt: new Date().toISOString(),
    };
    this.drafts.set(id, full);
    return full;
  }

  getDraft(id: string): OnboardingDraftRecord | null {
    return this.drafts.get(id) || null;
  }

  provisionTenant(draftId: string, reason = 'Onboarding saga completed'): PlatformTenantRecord {
    const draft = this.drafts.get(draftId);
    const tenant: PlatformTenantRecord = {
      id: `ten_${Date.now()}`,
      name: draft?.hotelName || '',
      subdomain: draft?.subdomain || '',
      country: draft?.country || '',
      propertyType: draft?.propertyType || 'Boutique hotel',
      isDiningOnly: draft?.isDiningOnly ?? false,
      roomsCount: draft?.numberOfRooms || 0,
      tablesCount: draft?.numberOfTables || 0,
      seatingCapacity: draft?.seatingCapacity || 0,
      plan: draft?.plan || 'Growth',
      planPriceDisplay: '',
      usageDisplay: '',
      featuresDisplay: (draft?.features || []).join(', '),
      features: draft?.features || [],
      status: 'active',
      bookingsCount: 0,
      diningOrdersCount: 0,
      ownerEmail: draft?.ownerEmail || '',
      createdAt: new Date().toISOString(),
    };
    this._tenants.update((prev) => [tenant, ...prev]);
    this.platformAuth.logAuditEvent({
      action: 'tenant:provision:launch',
      targetTenantId: tenant.id,
      reason,
      after: { subdomain: tenant.subdomain, plan: tenant.plan },
    });
    return tenant;
  }

  sendSupportMessage(conversationId: string, message: string): void {
    const trimmed = message.trim();
    if (!trimmed) return;
    this._supportConversations.update((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              lastMessage: trimmed,
              updatedAt: new Date().toISOString(),
              messages: [
                ...(c.messages ?? []),
                {
                  id: `msg_${Date.now()}`,
                  senderRole: 'platform_operator' as const,
                  senderName: this.platformAuth.currentUser()?.displayName || 'Platform Support',
                  message: trimmed,
                  timestamp: 'Just now',
                },
              ],
            }
          : c
      )
    );
  }
}
