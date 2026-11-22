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
  readonly comparedChange = output<boolean>();

  protected readonly availabilityLabel = computed(
    () => AVAILABILITY_LABEL[this.listing().availability]
  );
  protected readonly soldOut = computed(
    () => this.listing().availability === 'sold-out'
  );

  protected toggleCompare(): void {
    this.comparedChange.emit(!this.compared());
  }
}
