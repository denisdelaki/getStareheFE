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

  readonly chartMaxValue = computed(() => {
    const maxVal = Math.max(0, ...this.overview().revenueWeek.bars.map((b) => b.value || 0));
    if (maxVal <= 0) return 100000;
    return Math.ceil((maxVal * 1.15) / 10000) * 10000;
  });

  readonly chartYTicks = computed(() => {
    const max = this.chartMaxValue();
    const fmt = (v: number) =>
      v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `${Math.round(v / 1_000)}k` : String(Math.round(v));
    return [fmt(max), fmt(max * 0.66), fmt(max * 0.33)];
  });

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
