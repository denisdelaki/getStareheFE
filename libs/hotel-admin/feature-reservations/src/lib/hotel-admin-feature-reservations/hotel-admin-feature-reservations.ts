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
  readonly selectedBookingId = signal<string>('');
  readonly showManualBookingModal = signal<boolean>(false);

  // Manual Booking Form state
  readonly newGuestName = signal<string>('');
  readonly newGuestEmail = signal<string>('');
  readonly newRoomNumber = signal<string>('');
  readonly newRoomTitle = signal<string>('');
  readonly newCheckIn = signal<string>('');
  readonly newCheckOut = signal<string>('');
  readonly newNights = signal<number>(1);
  readonly newAdults = signal<number>(1);
  readonly newAmount = signal<number>(0);
  readonly newPaymentStatus = signal<'Paid' | 'Pending'>('Pending');

  readonly tabs: TabItem[] = [
    { id: 'timeline', label: 'Timeline' },
    { id: 'table', label: 'Table view' },
  ];

  readonly currentPeriodLabel = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  private readonly windowStartDate = (() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  })();

  readonly timelineDates: string[] = Array.from({ length: 8 }, (_, idx) => {
    const d = new Date(this.windowStartDate.getTime() + idx * 86400000);
    const day = String(d.getDate()).padStart(2, '0');
    const mon = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
    return `${day} ${mon}`;
  });

  readonly bookings = this.adminData.bookings;
  readonly timeline = this.adminData.timeline;
  readonly rooms = this.adminData.rooms;
  readonly roomTypes = this.adminData.roomTypes;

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

  private diffDaysFromWindowStart(dateStr: string): number {
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return 0;
    return Math.round((parsed.getTime() - this.windowStartDate.getTime()) / 86400000);
  }

  getBarLeft(bar: { startDate: string }): string {
    const startIdx = Math.max(0, Math.min(7, this.diffDaysFromWindowStart(bar.startDate)));
    return `${startIdx * 12.5}%`;
  }

  getBarWidth(bar: { startDate: string; endDate: string }): string {
    const startIdx = this.diffDaysFromWindowStart(bar.startDate);
    const endIdx = this.diffDaysFromWindowStart(bar.endDate);
    const span = Math.max(1, Math.min(8, endIdx - startIdx));
    return `${span * 12.5}%`;
  }

  openManualBookingModal(): void {
    const todayIso = new Date().toISOString().slice(0, 10);
    const tomorrowIso = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const firstRoom = this.rooms()[0];
    const firstType = this.roomTypes()[0];
    const defaultRate = firstRoom?.nightlyRate || (firstType ? Math.round((firstType.basePriceMinor || 0) / 100) : 0);

    this.newGuestName.set('');
    this.newGuestEmail.set('');
    this.newRoomNumber.set(firstRoom?.roomNumber || '');
    this.newRoomTitle.set(firstRoom?.type || firstType?.name || '');
    this.newCheckIn.set(todayIso);
    this.newCheckOut.set(tomorrowIso);
    this.newNights.set(1);
    this.newAdults.set(1);
    this.newAmount.set(defaultRate);
    this.newPaymentStatus.set('Pending');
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
