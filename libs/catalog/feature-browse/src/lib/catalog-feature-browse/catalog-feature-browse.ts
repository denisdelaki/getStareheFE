import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { STABLE_CLOCK } from '@org/booking-util';
import { ROOMS_API } from '@org/catalog-data-access';
import type { RoomListing } from '@org/catalog-util';
import { RoomListingCardComponent } from '@org/catalog-ui';
import { TenantConfigService, withTenantPrefix } from '@org/shared-tenant';
import { SharedUiButton } from '@org/shared-ui-button';
import { addDays } from '@org/shared-util';

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseDay(value: string | null, fallback: string): Date {
  const source = value && DAY_PATTERN.test(value) ? value : fallback;
  const date = new Date(`${source}T12:00:00Z`);
  return Number.isNaN(date.getTime()) ? new Date(`${fallback}T12:00:00Z`) : date;
}

function resolveDayIso(value: string | null, fallback: string): string {
  return value && DAY_PATTERN.test(value) ? value : fallback;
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
  private readonly tenantConfig = inject(TenantConfigService);
  private readonly defaultClock = inject(STABLE_CLOCK);

  private readonly defaultCheckIn = this.defaultClock;
  private readonly defaultCheckOut = addDays(this.defaultClock, 3);

  protected readonly homeRoute = computed(() => withTenantPrefix('/'));
  protected readonly compareRoute = computed(() => withTenantPrefix('/compare'));

  protected readonly listings = toSignal(
    toObservable(this.tenantConfig.tenantId).pipe(
      switchMap(() => this.roomsApi.getListings())
    ),
    {
      initialValue: [] as readonly RoomListing[],
    }
  );

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  protected readonly checkInIso = computed(() =>
    resolveDayIso(this.params().get('checkIn'), this.defaultCheckIn)
  );
  protected readonly checkOutIso = computed(() =>
    resolveDayIso(this.params().get('checkOut'), this.defaultCheckOut)
  );

  protected readonly checkIn = computed(() =>
    parseDay(this.params().get('checkIn'), this.defaultCheckIn)
  );
  protected readonly checkOut = computed(() =>
    parseDay(this.params().get('checkOut'), this.defaultCheckOut)
  );

  protected readonly adultsCount = computed(() =>
    parseCount(this.params().get('adults'), 2)
  );
  protected readonly roomsCount = computed(() =>
    parseCount(this.params().get('rooms'), 1)
  );

  protected readonly bookingQuery = computed(() => ({
    checkIn: this.checkInIso(),
    checkOut: this.checkOutIso(),
    adults: this.adultsCount(),
    rooms: this.roomsCount(),
  }));

  protected readonly guestsLabel = computed(() => {
    const adults = this.adultsCount();
    const rooms = this.roomsCount();
    return `${adults} ${adults === 1 ? 'adult' : 'adults'} · ${rooms} ${rooms === 1 ? 'room' : 'rooms'}`;
  });

  protected readonly viewLabel = computed(
    () => this.params().get('view') ?? 'All views'
  );
  protected readonly priceLabel = computed(
    () => this.params().get('price') ?? 'any'
  );

  protected readonly compared = signal<ReadonlySet<string>>(new Set());
  protected readonly validCompared = computed(() => {
    const validSlugs = new Set(this.listings().map((l) => l.slug));
    return new Set([...this.compared()].filter((slug) => validSlugs.has(slug)));
  });
  protected readonly compareCount = computed(() => this.validCompared().size);
  protected readonly compareQuery = computed(() => ({
    rooms: [...this.validCompared()].join(','),
  }));

  protected isCompared(slug: string): boolean {
    return this.validCompared().has(slug);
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
