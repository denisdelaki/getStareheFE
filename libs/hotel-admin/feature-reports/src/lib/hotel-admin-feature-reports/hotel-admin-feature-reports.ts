import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { BarChartComponent, KpiCardComponent } from '@org/hotel-admin-ui';

@Component({
  selector: 'lib-hotel-admin-feature-reports',
  standalone: true,
  imports: [CommonModule, KpiCardComponent, BarChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-reports.html',
  styleUrl: './hotel-admin-feature-reports.css',
})
export class HotelAdminFeatureReports {
  private readonly adminData = inject(AdminDataService);

  readonly reports = this.adminData.reports;

  readonly kpis = computed(() => {
    const rep = this.reports();
    return [
      {
        label: 'ROOM REVENUE',
        value: `KES ${(rep.roomRevenue / 1000000).toFixed(2)}M`,
        delta: '↑ 8.2% vs last month',
      },
      {
        label: 'REVPAR',
        value: `KES ${rep.revPar.toLocaleString()}`,
        delta: '↑ 6.4% vs last month',
      },
      {
        label: 'AVERAGE STAY',
        value: `${rep.averageStayNights} nights`,
        delta: '+0.4 vs last month',
      },
      {
        label: 'DIRECT BOOKINGS',
        value: `${rep.directBookingsPercent}%`,
        delta: '↑ 4% vs last month',
      },
    ];
  });

  readonly weeklyBars = computed(() => {
    return this.reports().revenueByWeek.map((w) => ({
      label: w.week,
      value: w.amount,
      active: w.isCurrent,
    }));
  });
}
