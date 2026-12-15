import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminDataService, type StayAction } from '@org/hotel-admin-data-access';
import { SegmentedTabsComponent, StatusBadgeComponent, type TabItem } from '@org/hotel-admin-ui';
import { staleStay, stayError } from '@org/shared-api-client';
import type { BookingRecord } from '@org/shared-types';

@Component({
  selector: 'lib-hotel-admin-feature-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule, SegmentedTabsComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:focus)': 'refreshBookings()' },
  templateUrl: './hotel-admin-feature-reservations.html',
  styleUrl: './hotel-admin-feature-reservations.css',
})
export class HotelAdminFeatureReservations implements OnInit {
  private readonly adminData = inject(AdminDataService);

  readonly activeTab = signal<'timeline' | 'table'>('timeline');
  readonly selectedBookingId = signal<string>('');
  readonly showManualBookingModal = signal<boolean>(false);
  readonly confirmation = signal<{ booking: BookingRecord; action: StayAction } | null>(null);
  readonly roomId = signal('');
  readonly pending = signal(false);
  readonly refreshing = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly needsRefresh = signal(false);
  readonly issuedCode = signal<{ id: string; version: number; code: string; expires: string } | null>(null);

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
  readonly availableRooms = computed(() => {
    const booking = this.confirmation()?.booking;
    return this.rooms().filter(room => room.status === 'Available' && room.roomTypeId === booking?.roomTypeId);
  });
  readonly codeDetails = computed(() => {
    const issued = this.issuedCode();
    const booking = this.bookings().find(b => b.id === issued?.id);
    return issued && booking && !booking.memberLinked && booking.status === 'checked_in' &&
      booking.version === issued.version ? { ...issued, booking } : null;
  });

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

  ngOnInit(): void {
    void this.refreshBookings();
  }

  async refreshBookings(): Promise<void> {
    if (this.pending() || this.refreshing() || this.confirmation()) return;
    this.refreshing.set(true);
    try {
      await Promise.all([this.adminData.loadStays(), this.adminData.loadRoomInventory()]);
      this.needsRefresh.set(false);
      this.error.set('');
    } catch (error) {
      this.error.set(stayError(error, 'Could not refresh bookings and available rooms.'));
    } finally {
      this.refreshing.set(false);
    }
  }

  prompt(booking: BookingRecord, action: StayAction): void {
    if (this.pending() || this.needsRefresh()) return;
    this.selectBooking(booking.id);
    this.error.set('');
    this.success.set('');
    this.issuedCode.set(null);
    this.roomId.set('');
    this.confirmation.set({ booking, action });
  }

  async confirmStay(): Promise<void> {
    const change = this.confirmation();
    if (!change || this.pending() || this.needsRefresh()) return;
    const { booking, action } = change;
    if (action === 'check-in' && !this.availableRooms().some(room => room.id === this.roomId())) {
      this.error.set('Choose an available room for this stay.');
      return;
    }
    this.pending.set(true);
    this.error.set('');
    try {
      const result = await this.adminData.changeStay(booking, action, this.roomId() || undefined);
      if (result.linkCode && result.linkCodeExpiresAt) {
        this.issuedCode.set({
          id: result.id, version: result.version, code: result.linkCode, expires: result.linkCodeExpiresAt,
        });
      } else if (action === 'check-out') {
        this.success.set(`${result.guestName} checked out. Room ${result.roomNumber} is now Cleaning.`);
      }
      this.confirmation.set(null);
    } catch (error) {
      this.error.set(stayError(error, 'Could not update this booking. Please try again.'));
      if (staleStay(error)) {
        this.needsRefresh.set(true);
        this.confirmation.set(null);
      }
    } finally {
      this.pending.set(false);
    }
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
