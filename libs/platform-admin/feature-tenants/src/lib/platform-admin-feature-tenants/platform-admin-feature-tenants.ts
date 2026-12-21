import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { buildTenantAppUrls, VERCEL_APP_ORIGINS } from '@org/shared-tenant';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  getCapabilityError,
  PlatformAdminDataService,
  TENANT_CAPABILITIES,
} from '@org/platform-admin-data-access';
import { ApiError } from '@org/shared-api-client';
import {
  AuditActionRequest,
  PlatformAuditModalComponent,
  PlatformKpiCardComponent,
  PlatformStatusBadgeComponent,
} from '@org/platform-admin-ui';
import { PlatformAuthService } from '@org/shared-auth';
import type { PlatformTenantRecord, TemporaryCredentials } from '@org/shared-types';

@Component({
  selector: 'lib-platform-admin-feature-tenants',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    PlatformKpiCardComponent,
    PlatformStatusBadgeComponent,
    PlatformAuditModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './platform-admin-feature-tenants.html',
  styleUrl: './platform-admin-feature-tenants.css',
})
export class PlatformAdminFeatureTenants {
  readonly dataService = inject(PlatformAdminDataService);
  readonly authService = inject(PlatformAuthService);

  readonly overview = this.dataService.overview;
  readonly filteredTenants = this.dataService.filteredTenants;
  readonly supportConversations = this.dataService.supportConversations;
  readonly plans = this.dataService.plans;

  // Search & Filter state proxies
  get searchQuery(): string {
    return this.dataService.searchQuery();
  }
  set searchQuery(val: string) {
    this.dataService.searchQuery.set(val);
  }

  get selectedStatus(): string {
    return this.dataService.selectedStatus();
  }
  set selectedStatus(val: string) {
    this.dataService.selectedStatus.set(val);
  }

  get selectedPlan(): string {
    return this.dataService.selectedPlan();
  }
  set selectedPlan(val: string) {
    this.dataService.selectedPlan.set(val);
  }

  get selectedCountry(): string {
    return this.dataService.selectedCountry();
  }
  set selectedCountry(val: string) {
    this.dataService.selectedCountry.set(val);
  }

  get selectedType(): string {
    return this.dataService.selectedType();
  }
  set selectedType(val: string) {
    this.dataService.selectedType.set(val);
  }

  // Active modal state
  readonly auditModalOpen = signal<boolean>(false);
  readonly auditModalTitle = signal<string>('');
  readonly auditModalDescription = signal<string>('');
  readonly auditModalAction = signal<string>('');
  readonly auditModalIsDangerous = signal<boolean>(false);
  readonly auditModalRequiresStepUp = signal<boolean>(false);
  readonly auditModalSaving = signal(false);
  readonly auditModalError = signal('');
  readonly selectedTenantForAction = signal<PlatformTenantRecord | null>(null);

  // Plan modal state
  readonly planModalOpen = signal<boolean>(false);
  readonly targetPlan = signal<'Starter' | 'Growth' | 'Luxury'>('Growth');
  readonly planReason = signal<string>('');

  selectTargetPlan(name: string) {
    this.targetPlan.set(name as 'Starter' | 'Growth' | 'Luxury');
  }

  // Features modal state
  readonly featuresModalOpen = signal<boolean>(false);
  readonly selectedFeatures = signal<string[]>([]);
  readonly featureReason = signal<string>('');
  readonly capabilities = TENANT_CAPABILITIES;
  readonly featureSaving = signal(false);
  readonly featureError = signal('');

  readonly openMenuTenantId = signal<string | null>(null);

  // Admin password reset modal state
  readonly resetModalOpen = signal<boolean>(false);
  readonly resetModalLoading = signal<boolean>(false);
  readonly resetModalError = signal<string | null>(null);
  readonly resetCredentials = signal<TemporaryCredentials | null>(null);
  readonly resetTargetTenant = signal<PlatformTenantRecord | null>(null);
  readonly copiedResetField = signal<'email' | 'password' | null>(null);

  toggleRowMenu(tenantId: string, event: MouseEvent) {
    event.stopPropagation();
    if (this.openMenuTenantId() === tenantId) {
      this.openMenuTenantId.set(null);
    } else {
      this.openMenuTenantId.set(tenantId);
    }
  }

  closeMenus() {
    this.openMenuTenantId.set(null);
  }

  formatFeatures(features: string[]): string {
    if (!features || features.length === 0) return '—';
    return features.join(' · ');
  }

  // Audit action triggers
  promptSuspend(tenant: PlatformTenantRecord) {
    this.auditModalError.set('');
    this.closeMenus();
    this.selectedTenantForAction.set(tenant);
    this.auditModalTitle.set(`Suspend Tenant: ${tenant.name}`);
    this.auditModalDescription.set(
      `Suspending will immediately disable ${tenant.name}'s public website, member portal, and staff access. Staff will be greeted with a platform suspension notice.`
    );
    this.auditModalAction.set('suspend');
    this.auditModalIsDangerous.set(true);
    this.auditModalRequiresStepUp.set(true);
    this.auditModalOpen.set(true);
  }

  promptReactivate(tenant: PlatformTenantRecord) {
    this.auditModalError.set('');
    this.closeMenus();
    this.selectedTenantForAction.set(tenant);
    this.auditModalTitle.set(`Reactivate Tenant: ${tenant.name}`);
    this.auditModalDescription.set(
      `Reactivating will immediately restore ${tenant.name}'s public website, customer booking/dining ordering, and staff dashboard.`
    );
    this.auditModalAction.set('reactivate');
    this.auditModalIsDangerous.set(false);
    this.auditModalRequiresStepUp.set(false);
    this.auditModalOpen.set(true);
  }

  async handleAuditSubmit(req: AuditActionRequest) {
    const tenant = this.selectedTenantForAction();
    if (!tenant || this.auditModalSaving()) return;

    this.auditModalError.set('');
    this.auditModalSaving.set(true);
    try {
      if (this.auditModalAction() === 'suspend') {
        if (req.stepUpPassword) {
          const ok = this.authService.verifyStepUp(req.stepUpPassword);
          if (!ok) {
            alert('Invalid operator password for step-up authentication.');
            return;
          }
        }
        await this.dataService.updateTenantStatus(tenant.id, 'suspended', req.reason);
      } else if (this.auditModalAction() === 'reactivate') {
        await this.dataService.updateTenantStatus(tenant.id, 'active', req.reason);
      }

      this.auditModalOpen.set(false);
      this.selectedTenantForAction.set(null);
    } catch (error) {
      const body: unknown = error instanceof ApiError ? error.body : null;
      this.auditModalError.set(getCapabilityError(body) || 'Could not update tenant status. Please try again.');
    } finally {
      this.auditModalSaving.set(false);
    }
  }

  openChangePlan(tenant: PlatformTenantRecord) {
    this.closeMenus();
    this.selectedTenantForAction.set(tenant);
    this.targetPlan.set(tenant.plan);
    this.planReason.set('');
    this.planModalOpen.set(true);
  }

  savePlanChange() {
    const tenant = this.selectedTenantForAction();
    if (!tenant || !this.planReason().trim()) return;

    this.dataService.updateTenantPlan(tenant.id, this.targetPlan(), this.planReason().trim());
    this.planModalOpen.set(false);
    this.selectedTenantForAction.set(null);
  }

  openFeaturesModal(tenant: PlatformTenantRecord) {
    this.closeMenus();
    this.selectedTenantForAction.set(tenant);
    this.selectedFeatures.set([...tenant.features]);
    this.featureReason.set('');
    this.featureError.set('');
    this.featuresModalOpen.set(true);
  }

  toggleFeatureItem(feature: string) {
    const current = this.selectedFeatures();
    if (current.includes(feature)) {
      this.selectedFeatures.set(current.filter((f) => f !== feature));
    } else {
      this.selectedFeatures.set([...current, feature]);
    }
  }

  async saveFeaturesChange() {
    const tenant = this.selectedTenantForAction();
    if (!tenant || this.featureReason().trim().length < 5 || this.featureSaving()) return;
    this.featureSaving.set(true);
    this.featureError.set('');
    try {
      await this.dataService.updateTenantFeatures(
        tenant.id, this.selectedFeatures(), this.featureReason().trim(), tenant.features,
      );
      this.featuresModalOpen.set(false);
      this.selectedTenantForAction.set(null);
    } catch (error) {
      const body: unknown = error instanceof ApiError ? error.body : null;
      const message = getCapabilityError(body);
      this.featureError.set(message || 'Could not save capabilities. Please try again.');
    } finally {
      this.featureSaving.set(false);
    }
  }

  getTenantPublicUrl(tenant: PlatformTenantRecord): string {
    return (
      tenant.publicUrl ||
      tenant.links?.public ||
      tenant.url ||
      buildTenantAppUrls(tenant.id)?.publicSite ||
      `${VERCEL_APP_ORIGINS.publicSite}/t/${tenant.id}`
    );
  }

  getTenantMemberUrl(tenant: PlatformTenantRecord): string {
    return (
      tenant.memberUrl ||
      tenant.links?.member ||
      buildTenantAppUrls(tenant.id)?.memberPortal ||
      `${VERCEL_APP_ORIGINS.memberPortal}/t/${tenant.id}`
    );
  }

  getTenantAdminUrl(tenant: PlatformTenantRecord): string {
    const base =
      tenant.adminUrl ||
      tenant.links?.admin ||
      buildTenantAppUrls(tenant.id)?.adminDashboard ||
      `${VERCEL_APP_ORIGINS.adminDashboard}/t/${tenant.id}`;
    return `${base.replace(/\/$/, '')}/services`;
  }

  viewTenantWebsite(tenant: PlatformTenantRecord) {
    this.closeMenus();
    window.open(this.getTenantPublicUrl(tenant), '_blank');
  }

  viewTenantAdmin(tenant: PlatformTenantRecord) {
    this.closeMenus();
    window.open(this.getTenantAdminUrl(tenant), '_blank');
  }

  viewTenantMember(tenant: PlatformTenantRecord) {
    this.closeMenus();
    window.open(this.getTenantMemberUrl(tenant), '_blank');
  }

  async resetTenantAdminPassword(tenant: PlatformTenantRecord): Promise<void> {
    this.closeMenus();
    this.resetTargetTenant.set(tenant);
    this.resetCredentials.set(null);
    this.resetModalError.set(null);
    this.resetModalLoading.set(true);
    this.resetModalOpen.set(true);

    try {
      const creds = await this.dataService.resetTenantAdminPassword(
        tenant.id,
        'Platform superadmin password reset'
      );
      this.resetCredentials.set(creds);
    } catch (err: any) {
      this.resetModalError.set(
        err?.body?.error?.message || err?.message || 'Failed to reset tenant admin password.'
      );
    } finally {
      this.resetModalLoading.set(false);
    }
  }

  copyResetCredential(value: string, field: 'email' | 'password'): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
      this.copiedResetField.set(field);
      setTimeout(() => this.copiedResetField.set(null), 2000);
    }
  }

  closeResetModal(): void {
    this.resetModalOpen.set(false);
    this.resetCredentials.set(null);
    this.resetTargetTenant.set(null);
    this.resetModalError.set(null);
  }
}
