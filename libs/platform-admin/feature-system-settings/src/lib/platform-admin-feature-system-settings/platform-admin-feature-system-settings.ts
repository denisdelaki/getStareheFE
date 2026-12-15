import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  getCapabilityError,
  PlatformAdminDataService,
  TENANT_CAPABILITIES,
} from '@org/platform-admin-data-access';
import { ApiError } from '@org/shared-api-client';
import {
  AuditActionRequest,
  PlatformAuditModalComponent,
} from '@org/platform-admin-ui';
import type { PlatformTenantRecord } from '@org/shared-types';

@Component({
  selector: 'lib-platform-admin-feature-system-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, PlatformAuditModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './platform-admin-feature-system-settings.html',
  styleUrl: './platform-admin-feature-system-settings.css',
})
export class PlatformAdminFeatureSystemSettings {
  readonly dataService = inject(PlatformAdminDataService);

  readonly tenants = this.dataService.tenants;
  readonly capabilities = TENANT_CAPABILITIES;
  readonly searchQuery = signal<string>('');
  readonly filterType = signal<string>('all');

  // Audit modal state
  readonly auditModalOpen = signal<boolean>(false);
  readonly selectedTenant = signal<PlatformTenantRecord | null>(null);
  readonly pendingFeature = signal<string | null>(null);
  readonly pendingNewFeaturesList = signal<string[]>([]);
  readonly modalDescription = signal<string>('');
  readonly featureSaving = signal(false);
  readonly featureError = signal('');

  readonly filteredTenants = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const ft = this.filterType();

    return this.tenants().filter((t) => {
      const matchQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.subdomain.toLowerCase().includes(q);

      const matchType =
        ft === 'all' ||
        (ft === 'dining-only' && t.isDiningOnly) ||
        (ft === 'lodging' && !t.isDiningOnly);

      return matchQuery && matchType;
    });
  });

  hasFeature(tenant: PlatformTenantRecord, feature: string): boolean {
    return tenant.features.includes(feature);
  }

  requestToggleFeature(tenant: PlatformTenantRecord, feature: string) {
    if (feature === 'lodging' && tenant.isDiningOnly) {
      alert('Room Bookings cannot be enabled for dining-only establishments without guest rooms.');
      return;
    }

    const current = [...tenant.features];
    const willEnable = !current.includes(feature);
    const updated = willEnable
      ? [...current, feature]
      : current.filter((f) => f !== feature);

    this.selectedTenant.set(tenant);
    this.featureError.set('');
    this.pendingFeature.set(feature);
    this.pendingNewFeaturesList.set(updated);
    this.modalDescription.set(
      `${willEnable ? 'Enabling' : 'Disabling'} the '${feature}' capability for ${tenant.name}. This takes effect on their admin dashboard and public site immediately.`
    );
    this.auditModalOpen.set(true);
  }

  async handleAuditSubmit(req: AuditActionRequest) {
    const tenant = this.selectedTenant();
    if (!tenant || this.featureSaving()) return;
    this.featureSaving.set(true);
    this.featureError.set('');
    try {
      await this.dataService.updateTenantFeatures(
        tenant.id, this.pendingNewFeaturesList(), req.reason, tenant.features,
      );
      this.auditModalOpen.set(false);
      this.selectedTenant.set(null);
      this.pendingFeature.set(null);
    } catch (error) {
      const body: unknown = error instanceof ApiError ? error.body : null;
      this.featureError.set(getCapabilityError(body) || 'Could not save capabilities. Please try again.');
    } finally {
      this.featureSaving.set(false);
    }
  }
}
