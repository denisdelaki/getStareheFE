import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ROOMS_API } from '@org/catalog-data-access';
import type { RoomListing } from '@org/catalog-util';
import { RoomListingCardComponent } from '@org/catalog-ui';
import { SharedUiButton } from '@org/shared-ui-button';

/** Demo stay window used when the page is opened without search params. */
const DEFAULT_CHECK_IN = '2026-11-20';
const DEFAULT_CHECK_OUT = '2026-11-23';
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseDay(value: string | null, fallback: string): Date {
  const source = value && DAY_PATTERN.test(value) ? value : fallback;
  const date = new Date(`${source}T12:00:00Z`);
  return Number.isNaN(date.getTime()) ? new Date(`${fallback}T12:00:00Z`) : date;
}

function parseCount(value: string | null, fallback: number): number {
  const n = Number.parseInt(value ?? '', 10);
  return Number.isFinite(n) && n >= 1 ? n : fallback;
}

@Component({
  selector: 'lib-catalog-feature-browse',
  standalone: true,
  imports: [DatePipe, RouterLink, SharedUiButton, RoomListingCardComponent],
  templateUrl: './catalog-feature-browse.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogFeatureBrowse {
  private readonly route = inject(ActivatedRoute);
  private readonly roomsApi = inject(ROOMS_API);

  protected readonly listings = toSignal(this.roomsApi.getListings(), {
    initialValue: [] as readonly RoomListing[],
  });

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  protected readonly checkIn = computed(() =>
    parseDay(this.params().get('checkIn'), DEFAULT_CHECK_IN)
  );
  protected readonly checkOut = computed(() =>
    parseDay(this.params().get('checkOut'), DEFAULT_CHECK_OUT)
  );

  protected readonly guestsLabel = computed(() => {
    const adults = parseCount(this.params().get('adults'), 2);
    const rooms = parseCount(this.params().get('rooms'), 1);
    return `${adults} ${adults === 1 ? 'adult' : 'adults'} · ${rooms} ${rooms === 1 ? 'room' : 'rooms'}`;
  });

  protected readonly viewLabel = computed(
    () => this.params().get('view') ?? 'Ocean view'
  );
  protected readonly priceLabel = computed(
    () => this.params().get('price') ?? 'any'
  );

  /** Pre-selected to mirror the design sample (two rooms in the compare tray). */
  protected readonly compared = signal<ReadonlySet<string>>(
    new Set(['the-ocean-suite', 'the-garden-retreat'])
  );
  protected readonly compareCount = computed(() => this.compared().size);
  protected readonly compareQuery = computed(() => ({
    rooms: [...this.compared()].join(','),
  }));

  protected isCompared(slug: string): boolean {
    return this.compared().has(slug);
  }

  protected setCompared(slug: string, selected: boolean): void {
    this.compared.update((current) => {
      const next = new Set(current);
      if (selected) next.add(slug);
      else next.delete(slug);
      return next;
    });
  }
}
