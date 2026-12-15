import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MemberStoreService, type MemberBooking } from '@org/member-data-access';
import { staleStay, stayError } from '@org/shared-api-client';
import { ConfirmDialogComponent, SegmentedTabsComponent } from '@org/member-ui';
import { formatMoney } from '@org/shared-util';
import { TenantConfigService } from '@org/shared-tenant';

@Component({
  selector: 'lib-member-feature-bookings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    SegmentedTabsComponent,
    ConfirmDialogComponent,
  ],
  templateUrl: './member-feature-bookings.html',
  styleUrl: './member-feature-bookings.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:focus)': 'refreshBookings()' },
})
export class MemberFeatureBookings {
  private readonly memberStore = inject(MemberStoreService);
  private readonly tenantConfigService = inject(TenantConfigService);

  readonly tenant = this.tenantConfigService.tenant;
  readonly bookings = this.memberStore.bookings;
  readonly lastStay = this.memberStore.lastStay;

  readonly activeTab = signal<'Current' | 'Upcoming' | 'Past' | 'Cancelled'>('Current');
  readonly linkCode = signal('');
  readonly checkingOut = signal<MemberBooking | null>(null);
  readonly saving = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly needsRefresh = signal(false);
  readonly showCancelDialog = signal(false);
  readonly selectedBookingId = signal<string | null>(null);

  readonly filteredBookings = computed(() => {
    const tab = this.activeTab();
    if (tab === 'Current') {
      return this.bookings().filter((b) => b.status === 'checked_in');
    }
    if (tab === 'Upcoming') {
      return this.bookings().filter((b) => b.isUpcoming && b.status === 'confirmed');
    }
    if (tab === 'Past') {
      return this.bookings().filter((b) => b.status === 'past' || b.status === 'checked_out');
    }
    return this.bookings().filter((b) => b.status === 'cancelled');
  });

  constructor() {
    effect(() => {
      this.tenantConfigService.tenantId();
      this.linkCode.set('');
      this.checkingOut.set(null);
      this.success.set('');
      void this.refreshBookings(true);
    });
  }

  async refreshBookings(initial = false): Promise<void> {
    if (!initial && (this.loading() || this.saving() || this.checkingOut())) return;
    this.loading.set(true);
    this.error.set('');
    try {
      await this.memberStore.loadBookings();
      this.needsRefresh.set(false);
    } catch (error) {
      this.error.set(stayError(error, 'Could not load your stays. Refresh bookings to try again.'));
    } finally {
      this.loading.set(false);
    }
  }

  async linkStay(): Promise<void> {
    if (this.saving() || this.loading() || !this.linkCode().trim()) return;
    this.saving.set(true);
    this.error.set('');
    this.success.set('');
    try {
      await this.memberStore.linkStay(this.linkCode());
      this.linkCode.set('');
      this.activeTab.set('Current');
      this.success.set('Stay linked. You can check out here when you leave.');
    } catch (error) {
      this.error.set(stayError(error, 'Could not link this stay. Please check the code.'));
    } finally {
      this.saving.set(false);
    }
  }

  async confirmCheckout(): Promise<void> {
    const booking = this.checkingOut();
    if (!booking || this.saving() || this.needsRefresh()) return;
    this.checkingOut.set(null);
    this.saving.set(true);
    this.error.set('');
    this.success.set('');
    try {
      await this.memberStore.checkOut(booking);
      this.activeTab.set('Past');
      this.success.set(`You’ve checked out of room ${booking.roomNumber}. Thank you for staying with us.`);
    } catch (error) {
      this.needsRefresh.set(staleStay(error));
      this.error.set(stayError(error, 'Could not check out. Refresh bookings or contact the front desk.'));
    } finally {
      this.saving.set(false);
    }
  }

  onTabChange(tab: string): void {
    if (tab === 'Current' || tab === 'Upcoming' || tab === 'Past' || tab === 'Cancelled') {
      this.activeTab.set(tab);
    }
  }

  promptCancel(id: string): void {
    this.selectedBookingId.set(id);
    this.showCancelDialog.set(true);
  }

  confirmCancel(): void {
    const id = this.selectedBookingId();
    if (id) {
      this.memberStore.cancelBooking(id);
    }
    this.showCancelDialog.set(false);
    this.selectedBookingId.set(null);
  }

  dismissCancel(): void {
    this.showCancelDialog.set(false);
    this.selectedBookingId.set(null);
  }

  modifyBooking(id: string): void {
    this.memberStore.modifyBooking(id);
  }

  formatPrice(amount: number): string {
    return formatMoney(amount, this.tenant().currency, this.tenant().locale);
  }
}
