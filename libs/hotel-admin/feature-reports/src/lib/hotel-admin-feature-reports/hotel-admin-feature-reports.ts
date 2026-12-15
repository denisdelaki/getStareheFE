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

function formatCompactMoney(amount: number, currency = 'KES'): string {
  if (Math.abs(amount) >= 1_000_000) {
    return `${currency} ${(amount / 1_000_000).toFixed(2)}M`;
  }
  return `${currency} ${Math.round(amount).toLocaleString()}`;
}

function formatAxisTick(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(Math.round(value));
}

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
  readonly bookings = this.adminData.bookings;
  readonly rooms = this.adminData.rooms;

  readonly currentPeriodLabel = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  readonly kpis = computed(() => {
    if (this.isDiningOnly()) {
      const eod = this.endOfDayReport();
      return [
        {
          label: 'F&B REVENUE TODAY',
          value: formatCompactMoney(eod.totalRevenue),
          sublabel: `${eod.ordersCount} order${eod.ordersCount === 1 ? '' : 's'} recorded`,
        },
        {
          label: 'AVG SPEND / COVER',
          value: `KES ${eod.averageSpendPerCover.toLocaleString()}`,
          sublabel: `${eod.coversTotal} covers served`,
        },
        {
          label: 'COVERS SERVED',
          value: `${eod.coversTotal}`,
          sublabel: `${eod.ordersCount} ticket${eod.ordersCount === 1 ? '' : 's'}`,
        },
        {
          label: 'TIPS COLLECTED',
          value: `KES ${eod.totalTips.toLocaleString()}`,
          sublabel: 'Recorded gratuities',
        },
      ];
    }

    const rep = this.reports();
    const bookingsCount = this.bookings().length;
    const roomsCount = this.rooms().length;
    return [
      {
        label: 'ROOM REVENUE',
        value: formatCompactMoney(rep.roomRevenue),
        sublabel: `${bookingsCount} booking${bookingsCount === 1 ? '' : 's'} loaded`,
      },
      {
        label: 'REVPAR',
        value: `KES ${rep.revPar.toLocaleString()}`,
        sublabel: `${roomsCount} room${roomsCount === 1 ? '' : 's'} in inventory`,
      },
      {
        label: 'AVERAGE STAY',
        value: `${rep.averageStayNights} nights`,
        sublabel: bookingsCount > 0 ? 'Across active stays' : 'No stays yet',
      },
      {
        label: 'DIRECT BOOKINGS',
        value: `${rep.directBookingsPercent}%`,
        sublabel: bookingsCount > 0 ? 'Share of bookings' : 'No bookings yet',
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

  readonly chartMaxValue = computed(() => {
    const maxVal = Math.max(0, ...this.weeklyBars().map((b) => b.value));
    if (maxVal <= 0) return 100000;
    return Math.ceil((maxVal * 1.15) / 10000) * 10000;
  });

  readonly chartYTicks = computed(() => {
    const max = this.chartMaxValue();
    return [formatAxisTick(max), formatAxisTick(max * 0.66), formatAxisTick(max * 0.33)];
  });

  readonly chartSubtitle = computed(() => {
    const total = this.weeklyBars().reduce((sum, b) => sum + b.value, 0);
    return `${this.currentPeriodLabel.toUpperCase()} / ${formatCompactMoney(total)}`;
  });

  downloadReport(): void {
    const rep = this.reports();
    const eod = this.endOfDayReport();
    const lines = [
      'Metric,Value',
      `Period,"${this.currentPeriodLabel}"`,
      `Room Revenue,KES ${rep.roomRevenue}`,
      `RevPAR,KES ${rep.revPar}`,
      `Average Stay,${rep.averageStayNights} nights`,
      `Direct Bookings,${rep.directBookingsPercent}%`,
      `Settled Payments Revenue,KES ${eod.totalRevenue}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `property_report_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
