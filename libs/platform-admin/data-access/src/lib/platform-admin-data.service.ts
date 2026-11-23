import { Injectable, computed, inject, signal } from '@angular/core';
import { mockBackend } from '@org/mock-api';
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

  private readonly _overview = signal<PlatformOverviewKpis>(mockBackend.getPlatformOverview());
  private readonly _tenants = signal<PlatformTenantRecord[]>(mockBackend.getPlatformTenants());
  private readonly _plans = signal<PlatformPlanRecord[]>(mockBackend.getPlatformPlans());
  private readonly _supportConversations = signal<SupportConversationRecord[]>(
    mockBackend.getSupportConversations(),
  );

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

  refresh(): void {
    this._overview.set(mockBackend.getPlatformOverview());
    this._tenants.set(mockBackend.getPlatformTenants());
  }

  updateTenantStatus(tenantId: string, nextStatus: TenantLifecycleStatus, reason: string): void {
    const prev = this._tenants().find((t) => t.id === tenantId);
    mockBackend.updateTenantStatus(tenantId, nextStatus, reason);
    this.platformAuth.logAuditEvent({
      action: `tenant:status:${nextStatus}`,
      targetTenantId: tenantId,
      reason,
      before: { status: prev?.status },
      after: { status: nextStatus },
    });
    this.refresh();
  }

  updateTenantPlan(tenantId: string, nextPlan: 'Starter' | 'Growth' | 'Luxury', reason: string): void {
    const prev = this._tenants().find((t) => t.id === tenantId);
    mockBackend.updateTenantPlan(tenantId, nextPlan, reason);
    this.platformAuth.logAuditEvent({
      action: 'tenant:plan:update',
      targetTenantId: tenantId,
      reason,
      before: { plan: prev?.plan },
      after: { plan: nextPlan },
    });
    this.refresh();
  }

  updateTenantFeatures(tenantId: string, features: string[], reason: string): void {
    const prev = this._tenants().find((t) => t.id === tenantId);
    mockBackend.updateTenantFeatures(tenantId, features, reason);
    this.platformAuth.logAuditEvent({
      action: 'tenant:features:update',
      targetTenantId: tenantId,
      reason,
      before: { features: prev?.features },
      after: { features },
    });
    this.refresh();
  }

  checkSubdomain(subdomain: string): { available: boolean; reason?: string } {
    return mockBackend.checkSubdomainAvailability(subdomain);
  }

  saveDraft(draft: Partial<OnboardingDraftRecord>): OnboardingDraftRecord {
    return mockBackend.saveOnboardingDraft(draft);
  }

  getDraft(id: string): OnboardingDraftRecord | null {
    return mockBackend.getOnboardingDraft(id);
  }

  provisionTenant(draftId: string, reason = 'Onboarding saga completed'): PlatformTenantRecord {
    const tenant = mockBackend.provisionTenantFromOnboarding(draftId);
    this.platformAuth.logAuditEvent({
      action: 'tenant:provision:launch',
      targetTenantId: tenant.id,
      reason,
      after: { subdomain: tenant.subdomain, plan: tenant.plan },
    });
    this.refresh();
    return tenant;
  }

  sendSupportMessage(conversationId: string, message: string): void {
    mockBackend.addSupportMessage(conversationId, message);
    this._supportConversations.set([...mockBackend.getSupportConversations()]);
  }
}
