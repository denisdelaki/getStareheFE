import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MemberStoreService } from '@org/member-data-access';
import { CapabilityService, TerminologyService, TenantConfigService } from '@org/shared-tenant';
import { ProgressRingComponent } from '@org/member-ui';

@Component({
  selector: 'lib-member-feature-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, ProgressRingComponent],
  templateUrl: './member-feature-dashboard.html',
  styleUrl: './member-feature-dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberFeatureDashboard {
  private readonly memberStore = inject(MemberStoreService);
  private readonly tenantConfigService = inject(TenantConfigService);
  readonly capability = inject(CapabilityService);
  readonly terminology = inject(TerminologyService);

  readonly tenant = this.tenantConfigService.tenant;
  readonly profile = this.memberStore.profile;
  readonly upcomingBooking = this.memberStore.upcomingBooking;

  readonly daysUntilStay = computed(() => {
    return this.upcomingBooking()?.daysUntilStay ?? 7;
  });
}
