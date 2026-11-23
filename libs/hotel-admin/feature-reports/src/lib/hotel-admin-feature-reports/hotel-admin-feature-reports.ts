import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { CapabilityService } from '@org/shared-tenant';
import { BarChartComponent, KpiCardComponent, StatusBadgeComponent } from '@org/hotel-admin-ui';

@Component({
  selector: 'lib-hotel-admin-feature-reports',
  standalone: true,
  imports: [CommonModule, KpiCardComponent, BarChartComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-reports.html',
  styleUrl: './hotel-admin-feature-reports.css',
})
export class HotelAdminFeatureReports {
  private readonly adminData = inject(AdminDataService);
  private readonly capabilityService = inject(CapabilityService);

  readonly activeTab = signal<'performance' | 'eod' | 'servers' | 'inventory'>('performance');

  readonly isDiningOnly = this.capabilityService.isDiningOnly;
  readonly reports = this.adminData.reports;
  readonly endOfDayReport = this.adminData.endOfDayReport;
  readonly serverSales = this.adminData.serverSales;
  readonly inventoryDepletions = this.adminData.inventoryDepletions;

  readonly kpis = computed(() => {
    if (this.isDiningOnly()) {
      const eod = this.endOfDayReport();
      return [
        {
          label: 'F&B REVENUE TODAY',
          value: `KES ${eod.totalRevenue.toLocaleString()}`,
          delta: '↑ 11.4% vs last month',
        },
        {
          label: 'AVG SPEND / COVER',
          value: `KES ${eod.averageSpendPerCover.toLocaleString()}`,
          delta: '↑ 2.8% vs last month',
        },
        {
          label: 'COVERS SERVED',
          value: `${eod.coversTotal} diners`,
          delta: `${eod.ordersCount} tickets closed`,
        },
        {
          label: 'TIPS COLLECTED',
          value: `KES ${eod.totalTips.toLocaleString()}`,
          delta: '100% server allocated',
        },
      ];
    }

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
