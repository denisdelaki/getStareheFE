import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  Renderer2,
  signal,
} from '@angular/core';
import { CommonModule, DOCUMENT, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { ROOMS_API, RoomDetail, RoomSummary, CompareStore } from '@org/catalog-data-access';
import { StaySearchStore } from '@org/booking-data-access';
import { DateRangePickerComponent } from '@org/booking-ui';
import { TenantConfigService, withTenantPrefix } from '@org/shared-tenant';
import { SharedUiIcon } from '@org/shared-ui-icon';

@Component({
  selector: 'lib-catalog-feature-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    DecimalPipe,
    DateRangePickerComponent,
    SharedUiIcon,
  ],
  templateUrl: './catalog-feature-details.html',
  styleUrl: './catalog-feature-details.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogFeatureDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly roomsApi = inject(ROOMS_API);
  private readonly tenantConfig = inject(TenantConfigService);
  readonly stayStore = inject(StaySearchStore);
  readonly compareStore = inject(CompareStore);
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly renderer = inject(Renderer2);
  private readonly destroyRef = inject(DestroyRef);

  // State
  readonly room = signal<RoomDetail | null>(null);
  readonly relatedRooms = signal<readonly RoomSummary[]>([]);
  readonly notFound = signal<boolean>(false);
  readonly activeImageIndex = signal<number>(0);
  readonly lightboxOpen = signal<boolean>(false);
  readonly liveQuote = signal<{
    nightlyRate: number;
    nights: number;
    subtotal: number;
    taxes: number;
    total: number;
  } | null>(null);

  private activeSlug = signal<string | null>(null);
  private roomSub: Subscription | null = null;
  private relatedSub: Subscription | null = null;
  private quoteSub: Subscription | null = null;

  readonly homeRoute = computed(() => withTenantPrefix('/'));
  readonly stayRoute = computed(() => withTenantPrefix('/stay'));

  // Pricing computations based on authoritative backend quote or room preview fallback
  readonly nights = computed(() => Math.max(1, this.stayStore.nights()));
  readonly subtotal = computed(() => {
    const q = this.liveQuote();
    if (q && q.total > 0) return q.subtotal;
    const r = this.room();
    if (!r) return 0;
    return r.pricePerNight * this.nights();
  });
  readonly taxes = computed(() => {
    const q = this.liveQuote();
    if (q && q.total > 0) return q.taxes;
    const r = this.room();
    const rate = r?.priceBreakdown?.taxRate ?? 0.16;
    return Math.round(this.subtotal() * rate);
  });
  readonly taxPercent = computed(() => {
    const sub = this.subtotal();
    if (sub > 0 && this.liveQuote()?.total) {
      return Math.round((this.taxes() / sub) * 100);
    }
    const r = this.room();
    return Math.round((r?.priceBreakdown?.taxRate ?? 0.16) * 100);
  });
  readonly total = computed(() => {
    const q = this.liveQuote();
    if (q && q.total > 0) return q.total;
    return this.subtotal() + this.taxes();
  });

  readonly isCompared = computed(() => {
    const r = this.room();
    return r ? this.compareStore.isSelected(r.id) || this.compareStore.isSelected(r.slug) : false;
  });

  constructor() {
    effect(() => {
      const slug = this.activeSlug();
      // Track active tenantId so room details re-fetch if tenant changes
      this.tenantConfig.tenantId();
      if (slug) {
        this.loadRoom(slug);
      }
    });

    effect(() => {
      const r = this.room();
      const checkIn = this.stayStore.checkIn();
      const checkOut = this.stayStore.checkOut();
      this.quoteSub?.unsubscribe();
      this.liveQuote.set(null);

      if (!r || !checkIn || !checkOut || typeof this.roomsApi.checkAvailability !== 'function') {
        return;
      }
      this.quoteSub = this.roomsApi.checkAvailability(r.slug, checkIn, checkOut).subscribe({
        next: (quote) => {
          if (quote && quote.available && quote.total > 0) {
            this.liveQuote.set(quote);
          }
        },
        error: () => {
          // Keep preview computation if quote request fails
        },
      });
    });

    this.destroyRef.onDestroy(() => {
      this.roomSub?.unsubscribe();
      this.relatedSub?.unsubscribe();
      this.quoteSub?.unsubscribe();
    });
  }

  ngOnInit(): void {
    // Sync any query params into stayStore
    const qParams = this.route.snapshot.queryParams;
    if (qParams && Object.keys(qParams).length > 0) {
      this.stayStore.syncFromQueryParams(qParams);
    }

    const sub = this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') || params.get('hotelId');
      if (slug) {
        this.activeSlug.set(slug);
      }
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  loadRoom(slug: string): void {
    this.roomSub?.unsubscribe();
    this.liveQuote.set(null);
    this.roomSub = this.roomsApi.getRoomBySlug(slug).subscribe({
      next: (data) => {
        if (!data) {
          this.notFound.set(true);
          this.room.set(null);
          return;
        }
        this.notFound.set(false);
        this.room.set(data);
        this.activeImageIndex.set(0);
        this.setupSeoAndJsonLd(data);
        this.loadRelated(data.id);
      },
      error: () => {
        this.notFound.set(true);
        this.room.set(null);
      },
    });
  }

  private loadRelated(currentId: string): void {
    this.relatedSub?.unsubscribe();
    this.relatedSub = this.roomsApi.getFeaturedRooms().subscribe({
      next: (all) => {
        this.relatedRooms.set(all.filter((r) => r.id !== currentId).slice(0, 2));
      },
    });
  }

  setActiveImage(index: number): void {
    this.activeImageIndex.set(index);
  }

  prevImage(): void {
    const r = this.room();
    if (!r || !r.galleryImages.length) return;
    this.activeImageIndex.update((curr) =>
      curr === 0 ? r.galleryImages.length - 1 : curr - 1
    );
  }

  nextImage(): void {
    const r = this.room();
    if (!r || !r.galleryImages.length) return;
    this.activeImageIndex.update((curr) =>
      curr === r.galleryImages.length - 1 ? 0 : curr + 1
    );
  }

  openLightbox(): void {
    this.lightboxOpen.set(true);
  }

  closeLightbox(): void {
    this.lightboxOpen.set(false);
  }

  toggleCompare(): void {
    const r = this.room();
    if (r) {
      this.compareStore.toggle(r.id);
    }
  }

  relatedDetailLink(slug: string): string[] {
    return [withTenantPrefix('/stay'), slug];
  }

  reserveRoom(): void {
    const r = this.room();
    if (!r) return;
    this.router.navigate([withTenantPrefix('/booking')], {
      queryParams: {
        room: r.slug,
        checkIn: this.stayStore.checkIn(),
        checkOut: this.stayStore.checkOut(),
        adults: this.stayStore.adults(),
        rooms: this.stayStore.rooms(),
      },
    });
  }

  private setupSeoAndJsonLd(room: RoomDetail): void {
    const title = `${room.title} · Starehe House | Diani Beach, Kenya`;
    this.titleService.setTitle(title);

    this.metaService.updateTag({ name: 'description', content: room.description });
    this.metaService.updateTag({ property: 'og:title', content: title });
    this.metaService.updateTag({ property: 'og:description', content: room.description });
    this.metaService.updateTag({ property: 'og:image', content: room.imageUrl });
    this.metaService.updateTag({ property: 'og:type', content: 'hotel' });

    // HotelRoom + Offer JSON-LD
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'HotelRoom',
      name: room.title,
      description: room.description,
      image: room.imageUrl,
      bed: {
        '@type': 'BedDetails',
        numberOfBeds: 1,
        typeOfBed: room.bed,
      },
      occupancy: {
        '@type': 'QuantitativeValue',
        maxValue: room.capacity.totalGuests,
      },
      amenityFeature: room.amenities.map((amenity) => ({
        '@type': 'LocationFeatureSpecification',
        name: amenity,
        value: true,
      })),
      offers: {
        '@type': 'Offer',
        price: room.pricePerNight,
        priceCurrency: 'KES',
        availability: 'https://schema.org/InStock',
        validFrom: '2026-01-01',
      },
    };

    const script = this.renderer.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(jsonLd);
    this.renderer.appendChild(this.document.head, script);

    this.destroyRef.onDestroy(() => {
      this.renderer.removeChild(this.document.head, script);
    });
  }
}
