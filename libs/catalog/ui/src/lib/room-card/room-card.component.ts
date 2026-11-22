import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import type { RoomSummary } from '@org/catalog-util';
import { SharedUiIcon } from '@org/shared-ui-icon';

@Component({
  selector: 'lib-room-card',
  standalone: true,
  imports: [DecimalPipe, RouterLink, SharedUiIcon],
  templateUrl: './room-card.component.html',
  styleUrl: './room-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoomCardComponent {
  readonly room = input.required<RoomSummary>();

  readonly accessibleName = computed(
    () =>
      `${this.room().title}, from KES ${this.room().pricePerNight.toLocaleString()} per night. ${this.room().area} square meters, ${this.room().bed}, ${this.room().feature}. View room details.`
  );
}
