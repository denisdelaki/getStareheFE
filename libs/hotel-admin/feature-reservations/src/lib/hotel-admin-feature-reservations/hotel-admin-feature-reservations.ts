import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { SegmentedTabsComponent, StatusBadgeComponent, type TabItem } from '@org/hotel-admin-ui';

@Component({
  selector: 'lib-hotel-admin-feature-reservations',
  standalone: true,
  imports: [CommonModule, SegmentedTabsComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-reservations.html',
  styleUrl: './hotel-admin-feature-reservations.css',
})
export class HotelAdminFeatureReservations {
  private readonly adminData = inject(AdminDataService);

  readonly activeTab = signal<'timeline' | 'table'>('timeline');
  readonly selectedBookingId = signal<string>('SH-2026-0482');

  readonly tabs: TabItem[] = [
    { id: 'timeline', label: 'Timeline' },
    { id: 'table', label: 'Table view' },
  ];

  readonly timelineDates = ['15 NOV', '16 NOV', '17 NOV', '18 NOV', '19 NOV', '20 NOV', '21 NOV', '22 NOV'];

  readonly bookings = this.adminData.bookings;
  readonly timeline = this.adminData.timeline;

  readonly selectedBooking = computed(() => {
    const list = this.bookings();
    return list.find((b) => b.id === this.selectedBookingId()) || list[0] || null;
  });

  onTabChange(tabId: string): void {
    this.activeTab.set(tabId as 'timeline' | 'table');
  }

  selectBooking(id: string): void {
    this.selectedBookingId.set(id);
  }

  checkIn(id: string): void {
    this.adminData.checkInBooking(id);
  }

  getBarLeft(bar: { startDate: string }): string {
    const day = parseInt(bar.startDate.split('-')[2], 10);
    const startIdx = Math.max(0, day - 15);
    return `${startIdx * 12.5}%`;
  }

  getBarWidth(bar: { startDate: string; endDate: string }): string {
    const startDay = parseInt(bar.startDate.split('-')[2], 10);
    const endDay = parseInt(bar.endDate.split('-')[2], 10);
    const span = Math.max(1, endDay - startDay);
    return `${span * 12.5}%`;
  }
}
