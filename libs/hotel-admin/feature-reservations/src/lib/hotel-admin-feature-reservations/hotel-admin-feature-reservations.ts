import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { SegmentedTabsComponent, StatusBadgeComponent, type TabItem } from '@org/hotel-admin-ui';

@Component({
  selector: 'lib-hotel-admin-feature-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule, SegmentedTabsComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hotel-admin-feature-reservations.html',
  styleUrl: './hotel-admin-feature-reservations.css',
})
export class HotelAdminFeatureReservations {
  private readonly adminData = inject(AdminDataService);

  readonly activeTab = signal<'timeline' | 'table'>('timeline');
  readonly selectedBookingId = signal<string>('SH-2026-0482');
  readonly showManualBookingModal = signal<boolean>(false);

  // Manual Booking Form state
  readonly newGuestName = signal<string>('');
  readonly newGuestEmail = signal<string>('');
  readonly newRoomNumber = signal<string>('101');
  readonly newRoomTitle = signal<string>('The Ocean Suite');
  readonly newCheckIn = signal<string>('2026-11-20');
  readonly newCheckOut = signal<string>('2026-11-24');
  readonly newNights = signal<number>(4);
  readonly newAdults = signal<number>(2);
  readonly newAmount = signal<number>(180000);
  readonly newPaymentStatus = signal<'Paid' | 'Pending'>('Paid');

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

  openManualBookingModal(): void {
    this.newGuestName.set('');
    this.newGuestEmail.set('');
    this.newRoomNumber.set('101');
    this.newRoomTitle.set('The Ocean Suite');
    this.newCheckIn.set('2026-11-20');
    this.newCheckOut.set('2026-11-24');
    this.newNights.set(4);
    this.newAdults.set(2);
    this.newAmount.set(180000);
    this.newPaymentStatus.set('Paid');
    this.showManualBookingModal.set(true);
  }

  closeManualBookingModal(): void {
    this.showManualBookingModal.set(false);
  }

  submitManualBooking(): void {
    const guestName = this.newGuestName().trim();
    if (!guestName) return;

    const created = this.adminData.createManualBooking({
      guestName,
      roomTitle: this.newRoomTitle(),
      roomNumber: this.newRoomNumber(),
      checkIn: this.newCheckIn(),
      checkOut: this.newCheckOut(),
      nights: Number(this.newNights()) || 1,
      adults: Number(this.newAdults()) || 1,
      amount: Number(this.newAmount()) || 0,
      paymentStatus: this.newPaymentStatus(),
      status: 'confirmed',
      bookingSource: 'direct',
    });

    this.selectedBookingId.set(created.id);
    this.closeManualBookingModal();
  }
}
