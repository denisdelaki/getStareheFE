import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  Renderer2,
  signal,
} from '@angular/core';
import { CommonModule, DOCUMENT, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { ROOMS_API, RoomDetail, RoomSummary, CompareStore } from '@org/catalog-data-access';
import { StaySearchStore } from '@org/booking-data-access';
import { DateRangePickerComponent } from '@org/booking-ui';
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

  // Pricing computations based on stayStore dates and room
  readonly nights = computed(() => Math.max(1, this.stayStore.nights()));
  readonly subtotal = computed(() => {
    const r = this.room();
    if (!r) return 0;
    return r.pricePerNight * this.nights();
  });
  readonly taxes = computed(() => Math.round(this.subtotal() * 0.16));
  readonly total = computed(() => this.subtotal() + this.taxes());

  readonly isCompared = computed(() => {
    const r = this.room();
    return r ? this.compareStore.isSelected(r.id) || this.compareStore.isSelected(r.slug) : false;
  });

  ngOnInit(): void {
    // Sync any query params into stayStore
    const qParams = this.route.snapshot.queryParams;
    if (qParams && Object.keys(qParams).length > 0) {
      this.stayStore.syncFromQueryParams(qParams);
    }

    const sub = this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') || params.get('hotelId') || 'the-ocean-suite';
      this.loadRoom(slug);
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  loadRoom(slug: string): void {
    const sub = this.roomsApi.getRoomBySlug(slug).subscribe({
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
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  private loadRelated(currentId: string): void {
    const sub = this.roomsApi.getFeaturedRooms().subscribe({
      next: (all) => {
        this.relatedRooms.set(all.filter((r) => r.id !== currentId).slice(0, 2));
      },
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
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

  reserveRoom(): void {
    const r = this.room();
    if (!r) return;
    this.router.navigate(['/booking'], {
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
