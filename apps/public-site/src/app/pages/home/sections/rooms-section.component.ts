import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RoomCardComponent } from '@org/catalog-ui';
import { RoomSummary } from '@org/catalog-data-access';
import { withTenantPrefix } from '@org/shared-tenant';
import { SharedUiButton } from '@org/shared-ui-button';
import { RoomsSectionContent } from '../models/home-content.model';

@Component({
  selector: 'app-rooms-section',
  standalone: true,
  imports: [RouterLink, RoomCardComponent, SharedUiButton],
  template: `
    <section class="w-full py-14 sm:py-20">
      <div class="max-w-content mx-auto px-6 sm:px-10 lg:px-16">
        <!-- Header Row -->
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <span class="block font-sans text-xs uppercase tracking-[0.2em] text-muted font-medium mb-3">
              {{ content().eyebrow }}
            </span>
            <h2 class="font-serif text-3xl sm:text-4xl lg:text-[42px] text-ink font-normal leading-tight tracking-tight">
              {{ content().title }}
            </h2>
          </div>

          <div>
            <a
              lib-button
              variant="secondary"
              size="md"
              [routerLink]="stayRoute()"
              aria-label="View all rooms"
            >
              {{ content().ctaLabel }}
            </a>
          </div>
        </div>

        <!-- Rooms Grid -->
        @if (rooms().length > 0) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
            @for (room of rooms(); track room.id) {
              <lib-room-card [room]="room" />
            }
          </div>
        } @else {
          <div class="rounded-3xl border border-border/70 bg-surface p-10 text-center">
            <p class="font-serif text-xl text-ink">Rooms &amp; suites coming soon.</p>
            <p class="mt-2 font-sans text-sm text-muted">
              No rooms are currently published for this property.
            </p>
          </div>
        }
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoomsSectionComponent {
  readonly content = input.required<RoomsSectionContent>();
  readonly rooms = input.required<readonly RoomSummary[]>();
  readonly stayRoute = computed(() => withTenantPrefix('/stay'));
}
