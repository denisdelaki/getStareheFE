import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import type { RoomSummary } from '@org/catalog-util';
import { withTenantPrefix } from '@org/shared-tenant';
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

  readonly detailLink = computed(() => [withTenantPrefix('/stay'), this.room().slug]);

  readonly metaParts = computed(() => {
    const r = this.room();
    const parts: string[] = [];
    if (r.area > 0) parts.push(`${r.area} m²`);
    if (r.bed) parts.push(r.bed);
    if (r.feature) parts.push(r.feature);
    return parts;
  });

  readonly accessibleName = computed(() => {
    const r = this.room();
    const meta = this.metaParts().join(', ');
    const metaSegment = meta ? ` ${meta}.` : '';
    return `${r.title}, from KES ${r.pricePerNight.toLocaleString()} per night.${metaSegment} View room details.`;
  });
}
