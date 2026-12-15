import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { TerminologyService } from '@org/shared-tenant';
import {
  ActivityFeedComponent,
  BarChartComponent,
  KpiCardComponent,
  StatusBadgeComponent,
} from '@org/hotel-admin-ui';

@Component({
  selector: 'lib-hotel-admin-feature-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    KpiCardComponent,
    BarChartComponent,
    ActivityFeedComponent,
    StatusBadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-dashboard.html',
  styleUrl: './hotel-admin-feature-dashboard.css',
})
export class HotelAdminFeatureDashboard {
  private readonly adminData = inject(AdminDataService);
  private readonly terminology = inject(TerminologyService);

  readonly overview = this.adminData.overview;

  readonly overviewSubtitle = computed(() => {
    const today = new Date().toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    return `${today} · ${this.terminology.overviewSubtitle()}`;
  });
  readonly arrivalsTitle = this.terminology.arrivalsSectionTitle;
  readonly unitHeader = this.terminology.unitNounCapitalized;
  readonly customerHeader = this.terminology.customerNounCapitalized;
}
