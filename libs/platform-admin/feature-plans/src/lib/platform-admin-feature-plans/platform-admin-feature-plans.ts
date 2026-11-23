import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlatformAdminDataService } from '@org/platform-admin-data-access';
import {
  AuditActionRequest,
  PlatformAuditModalComponent,
  PlatformKpiCardComponent,
  PlatformStatusBadgeComponent,
} from '@org/platform-admin-ui';
import type { PlatformTenantRecord } from '@org/shared-types';

@Component({
  selector: 'lib-platform-admin-feature-plans',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PlatformKpiCardComponent,
    PlatformStatusBadgeComponent,
    PlatformAuditModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './platform-admin-feature-plans.html',
  styleUrl: './platform-admin-feature-plans.css',
})
export class PlatformAdminFeaturePlans {
  readonly dataService = inject(PlatformAdminDataService);

  readonly overview = this.dataService.overview;
  readonly plans = this.dataService.plans;
  readonly tenants = this.dataService.tenants;

  readonly selectedPlanFilter = signal<string>('all');
  readonly planSearch = signal<string>('');

  // Plan modification modal
  readonly auditModalOpen = signal<boolean>(false);
  readonly selectedTenant = signal<PlatformTenantRecord | null>(null);
  readonly targetPlan = signal<'Starter' | 'Growth' | 'Luxury'>('Growth');

  readonly filteredSubscriptions = computed(() => {
    const pf = this.selectedPlanFilter().toLowerCase();
    const q = this.planSearch().trim().toLowerCase();

    return this.tenants().filter((t) => {
      const matchPlan = pf === 'all' || t.plan.toLowerCase() === pf;
      const matchQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.subdomain.toLowerCase().includes(q) ||
        t.ownerEmail.toLowerCase().includes(q);
      return matchPlan && matchQuery;
    });
  });

  getTenantCountForPlan(planName: string): number {
    return this.tenants().filter((t) => t.plan.toLowerCase() === planName.toLowerCase()).length;
  }

  openChangePlan(tenant: PlatformTenantRecord) {
    this.selectedTenant.set(tenant);
    this.targetPlan.set(tenant.plan);
    this.auditModalOpen.set(true);
  }

  handleAuditSubmit(req: AuditActionRequest) {
    const tenant = this.selectedTenant();
    if (!tenant) return;

    this.dataService.updateTenantPlan(tenant.id, this.targetPlan(), req.reason);
    this.auditModalOpen.set(false);
    this.selectedTenant.set(null);
  }
}
