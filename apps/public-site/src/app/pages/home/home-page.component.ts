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
import { DOCUMENT } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { ROOMS_API, RoomSummary } from '@org/catalog-data-access';
import { StaySearchQuery } from '@org/booking-ui';
import {
  CapabilityService,
  TenantConfigService,
  TerminologyService,
  withTenantPrefix,
} from '@org/shared-tenant';

import { HOME_PAGE_CONTENT } from './models/home-content.model';
import { HeroSectionComponent } from './sections/hero-section.component';
import { WelcomeSectionComponent } from './sections/welcome-section.component';
import { RoomsSectionComponent } from './sections/rooms-section.component';
import { ExperiencesSectionComponent } from './sections/experiences-section.component';
import { TestimonialSectionComponent } from './sections/testimonial-section.component';
import { LocationCtaSectionComponent } from './sections/location-cta-section.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    RouterLink,
    HeroSectionComponent,
    WelcomeSectionComponent,
    RoomsSectionComponent,
    ExperiencesSectionComponent,
    TestimonialSectionComponent,
    LocationCtaSectionComponent,
  ],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly roomsApi = inject(ROOMS_API);
  private readonly document = inject(DOCUMENT);
  private readonly renderer = inject(Renderer2);
  private readonly destroyRef = inject(DestroyRef);
  private readonly tenantConfig = inject(TenantConfigService);
  readonly capability = inject(CapabilityService);
  readonly terminology = inject(TerminologyService);

  readonly content = HOME_PAGE_CONTENT;
  readonly rooms = signal<readonly RoomSummary[]>([]);
  readonly dineRoute = computed(() => withTenantPrefix('/dine'));
  private roomsSub: Subscription | null = null;

  constructor() {
    effect(() => {
      // Track active tenantId & lodging capability so rooms re-fetch whenever tenant switches
      const activeTenantId = this.tenantConfig.tenantId();
      const hasLodging = this.capability.has('lodging');
      if (activeTenantId && hasLodging) {
        this.loadRooms();
      } else {
        this.roomsSub?.unsubscribe();
        this.roomsSub = null;
        this.rooms.set([]);
      }
    });
    this.destroyRef.onDestroy(() => {
      this.roomsSub?.unsubscribe();
    });
  }

  ngOnInit(): void {
    this.setupSeoAndJsonLd();
  }

  private loadRooms(): void {
    this.roomsSub?.unsubscribe();
    this.roomsSub = this.roomsApi.getFeaturedRooms().subscribe({
      next: (data) => this.rooms.set(data),
      error: () => this.rooms.set([]),
    });
  }

  handleSearch(query: StaySearchQuery): void {
    this.router.navigate([withTenantPrefix('/stay')], {
      queryParams: {
        checkIn: query.checkIn,
        checkOut: query.checkOut,
        adults: query.adults,
        rooms: query.rooms,
        category: query.category,
      },
    });
  }

  private setupSeoAndJsonLd(): void {
    const pageTitle = 'Starehe House · Diani | Boutique Coastal Sanctuary, Kenya';
    const pageDesc =
      'A secluded coastal sanctuary on Kenya’s sun-kissed shores. Experience barefoot luxury, unhurried moments, and thoughtful hospitality at Starehe House, Diani Beach.';

    this.titleService.setTitle(pageTitle);

    this.metaService.updateTag({ name: 'description', content: pageDesc });
    this.metaService.updateTag({ property: 'og:title', content: pageTitle });
    this.metaService.updateTag({ property: 'og:description', content: pageDesc });
    this.metaService.updateTag({ property: 'og:type', content: 'website' });
    this.metaService.updateTag({
      property: 'og:image',
      content: '/assets/images/home/hero-coastal-sanctuary.jpg',
    });
    this.metaService.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.metaService.updateTag({ name: 'twitter:title', content: pageTitle });
    this.metaService.updateTag({ name: 'twitter:description', content: pageDesc });
    this.metaService.updateTag({
      name: 'twitter:image',
      content: '/assets/images/home/hero-coastal-sanctuary.jpg',
    });

    // Structured JSON-LD Hotel Data
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Hotel',
      name: 'Starehe House',
      description: pageDesc,
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Diani Beach Road',
        addressLocality: 'Diani Beach',
        addressRegion: 'Kwale County',
        addressCountry: 'Kenya',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: '-4.2667',
        longitude: '39.5833',
      },
      telephone: '+254700123456',
      email: 'hello@starehehouse.com',
      url: 'https://starehehouse.com',
      priceRange: 'KES 22,000 - 48,000',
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
