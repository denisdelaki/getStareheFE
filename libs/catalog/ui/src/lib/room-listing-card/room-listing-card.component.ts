import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import type { RoomAvailability, RoomListing } from '@org/catalog-util';
import { withTenantPrefix } from '@org/shared-tenant';
import { SharedUiButton } from '@org/shared-ui-button';
import { SharedUiIcon } from '@org/shared-ui-icon';

const AVAILABILITY_LABEL: Record<RoomAvailability, string> = {
  available: 'Available',
  limited: 'Limited availability',
  'sold-out': 'Sold out',
};

@Component({
  selector: 'lib-room-listing-card',
  standalone: true,
  imports: [DecimalPipe, RouterLink, SharedUiButton, SharedUiIcon],
  templateUrl: './room-listing-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoomListingCardComponent {
  readonly listing = input.required<RoomListing>();
  readonly compared = input(false);
  readonly bookingQuery = input<Record<string, string | number>>({});
  readonly comparedChange = output<boolean>();

  protected readonly detailLink = computed(() => [
    withTenantPrefix('/stay'),
    this.listing().slug,
  ]);
  protected readonly bookingLink = computed(() => withTenantPrefix('/booking'));
  protected readonly mergedBookingQuery = computed(() => ({
    ...this.bookingQuery(),
    room: this.listing().slug,
  }));

  protected readonly metaLine = computed(() => {
    const l = this.listing();
    const parts: string[] = [];
    if (l.area > 0) parts.push(`${l.area} m²`);
    if (l.bed) parts.push(l.bed);
    if (l.feature) parts.push(l.feature);
    return parts.join(' · ');
  });

  protected readonly availabilityLabel = computed(() => {
    const l = this.listing();
    if (l.status && l.status !== 'available' && l.statusDisplay) {
      return l.statusDisplay;
    }
    if (l.availability === 'limited') {
      return AVAILABILITY_LABEL.limited;
    }
    return l.statusDisplay || AVAILABILITY_LABEL[l.availability] || 'Available';
  });
  protected readonly soldOut = computed(
    () => this.listing().availability === 'sold-out'
  );

  protected toggleCompare(): void {
    this.comparedChange.emit(!this.compared());
  }
}
