import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MemberStoreService } from '@org/member-data-access';
import { ConfirmDialogComponent, SegmentedTabsComponent } from '@org/member-ui';
import { formatMoney } from '@org/shared-util';
import { TenantConfigService } from '@org/shared-tenant';

@Component({
  selector: 'lib-member-feature-bookings',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    SegmentedTabsComponent,
    ConfirmDialogComponent,
  ],
  templateUrl: './member-feature-bookings.html',
  styleUrl: './member-feature-bookings.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberFeatureBookings {
  private readonly memberStore = inject(MemberStoreService);
  private readonly tenantConfigService = inject(TenantConfigService);

  readonly tenant = this.tenantConfigService.tenant;
  readonly bookings = this.memberStore.bookings;
  readonly lastStay = this.memberStore.lastStay;

  readonly activeTab = signal<'Upcoming' | 'Past' | 'Cancelled'>('Upcoming');
  readonly showCancelDialog = signal(false);
  readonly selectedBookingId = signal<string | null>(null);

  readonly filteredBookings = computed(() => {
    const tab = this.activeTab();
    if (tab === 'Upcoming') {
      return this.bookings().filter((b) => b.isUpcoming && b.status === 'confirmed');
    }
    if (tab === 'Past') {
      return this.bookings().filter((b) => b.status === 'past');
    }
    return this.bookings().filter((b) => b.status === 'cancelled');
  });

  onTabChange(tab: string): void {
    this.activeTab.set(tab as 'Upcoming' | 'Past' | 'Cancelled');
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
