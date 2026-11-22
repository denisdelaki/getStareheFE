import { Injectable, InjectionToken, Provider } from '@angular/core';
import { Observable, of } from 'rxjs';
import type {
  RoomDetail,
  RoomListing,
  RoomSummary,
} from '@org/catalog-util';

export type {
  RoomDetail,
  RoomGalleryImage,
  RoomListing,
  RoomPolicies,
  RoomSummary,
} from '@org/catalog-util';

export const MOCK_ROOM_DETAILS: readonly RoomDetail[] = [
  {
    id: 'room-1',
    slug: 'the-ocean-suite',
    title: 'The Ocean Suite',
    pricePerNight: 28000,
    area: 60,
    bed: 'King bed',
    feature: 'Ocean view',
    view: 'Ocean',
    imageUrl: '/assets/images/home/room-ocean-suite.webp',
    imageAlt: 'The Ocean Suite bedroom with canopy bed and panoramic ocean views',
    description:
      'Perched directly above the Indian Ocean, The Ocean Suite offers an expansive private terrace, custom hand-carved king canopy bed, and floor-to-ceiling glass doors framing sun-drenched coastal sunrises.',
    fullDescription:
      'Wake to the gentle rhythm of coastal tides. The Ocean Suite features sustainable mvule timber finishes, an open-concept en-suite bathroom with a freestanding stone soaking tub, artisanal brass fixtures, and a shaded daybed on the private terrace. Designed for unhurried contemplation and barefoot elegance.',
    amenities: [
      'Terrace',
      'Breakfast',
      'Wi-Fi',
      'Freestanding tub',
      'Air conditioning',
      'Espresso bar',
      'Artisanal robes',
      'Outdoor shower',
    ],
    availability: 'available',
    capacity: {
      adults: 2,
      children: 1,
      totalGuests: 3,
    },
    galleryImages: [
      {
        url: '/assets/images/home/room-ocean-suite.webp',
        alt: 'The Ocean Suite canopy bed facing the turquoise ocean waters',
        caption: 'Master bedroom with panoramic ocean views',
      },
      {
        url: '/assets/images/home/hero-coastal-sanctuary.jpg',
        alt: 'Terrace lounge overlooking Diani coral reef and palm canopy',
        caption: 'Private sunset terrace with ocean breeze',
      },
      {
        url: '/assets/images/home/room-pool-villa.jpg',
        alt: 'En-suite bathroom with natural stone soaking tub and outdoor shower',
        caption: 'Freestanding soaking tub with artisanal botanical toiletries',
      },
    ],
    highlights: [
      'Panoramic 180° Indian Ocean views',
      'Direct private access to cliffside sun lounge',
      'Daily curated coastal breakfast included',
      'Evening turndown ritual with indigenous botanical scents',
    ],
    policies: {
      checkInTime: '14:00',
      checkOutTime: '11:00',
      cancellation: 'Free until 17 Nov',
      smoking: 'Non-smoking suites throughout',
      pets: 'Service animals welcome upon prior notice',
    },
    priceBreakdown: {
      nightlyRate: 28000,
      taxRate: 0.16,
    },
  },
  {
    id: 'room-2',
    slug: 'the-garden-retreat',
    title: 'The Garden Retreat',
    pricePerNight: 22000,
    area: 45,
    bed: 'King bed',
    feature: 'Garden view',
    view: 'Garden',
    imageUrl: '/assets/images/home/room-garden-retreat.jpg',
    imageAlt: 'The Garden Retreat carved stone room opening to lush coastal gardens',
    description:
      'Immersed in indigenous coastal flora and birdsong, The Garden Retreat provides a cool, shaded oasis featuring natural coral-rag stone walls and a secluded garden patio.',
    fullDescription:
      'A peaceful haven sheltered under towering baobabs and flowering bougainvillea. Handcrafted Swahili carvings, a lavish king bed, woven palm mats, and indoor-outdoor living spaces that invite the fragrance of jasmine and ocean mist.',
    amenities: [
      'Patio',
      'Breakfast',
      'Wi-Fi',
      'Rain shower',
      'Air conditioning',
      'Botanical garden views',
      'Artisanal tea bar',
      'Organic amenities',
    ],
    availability: 'available',
    capacity: {
      adults: 2,
      children: 1,
      totalGuests: 3,
    },
    galleryImages: [
      {
        url: '/assets/images/home/room-garden-retreat.jpg',
        alt: 'The Garden Retreat bedroom with natural wood furnishings and garden terrace',
        caption: 'Serene interior framed by vibrant tropical gardens',
      },
      {
        url: '/assets/images/home/experience-spa.jpg',
        alt: 'Private garden veranda with lounge seating and shade canopy',
        caption: 'Private veranda surrounded by indigenous palms',
      },
      {
        url: '/assets/images/home/hero-coastal-sanctuary.jpg',
        alt: 'Pathways connecting garden retreats through flowering flora',
        caption: 'Lush tropical estate grounds',
      },
    ],
    highlights: [
      'Secluded private garden patio with hammock',
      'Calm, shaded environment ideal for restorative stays',
      'Artisanal tea & coffee ritual replenished daily',
      'Breakfast served in garden or on private patio',
    ],
    policies: {
      checkInTime: '14:00',
      checkOutTime: '11:00',
      cancellation: 'Free until 17 Nov',
      smoking: 'Non-smoking suites throughout',
      pets: 'Service animals welcome upon prior notice',
    },
    priceBreakdown: {
      nightlyRate: 22000,
      taxRate: 0.16,
    },
  },
  {
    id: 'room-3',
    slug: 'the-pool-villa',
    title: 'The Pool Villa',
    pricePerNight: 48000,
    area: 110,
    bed: '2 bedrooms',
    feature: 'Private pool',
    view: 'Private pool',
    imageUrl: '/assets/images/home/room-pool-villa.jpg',
    imageAlt: 'The Pool Villa with private lap pool, sun terrace, and evening lighting',
    description:
      'The pinnacle of private luxury at Starehe House. A two-bedroom sanctuary complete with its own private infinity pool, sundowner terrace, dedicated butler service, and generous entertaining pavilion.',
    fullDescription:
      'Crafted for families or intimate travel companions desiring absolute privacy. Includes two master en-suite bedrooms, a shaded outdoor dining boma, a private 12-meter pool overlooking coconut groves, and personalized dining experiences curated by our resident private chef.',
    amenities: [
      'Private pool',
      '2 bedrooms',
      'Breakfast',
      'Wi-Fi',
      'Butler service',
      'Private chef on request',
      'Full kitchen & bar',
      'Air conditioning',
    ],
    availability: 'available',
    capacity: {
      adults: 4,
      children: 2,
      totalGuests: 6,
    },
    galleryImages: [
      {
        url: '/assets/images/home/room-pool-villa.jpg',
        alt: 'The Pool Villa infinity pool at dusk with illuminated deck',
        caption: 'Private lap pool and open-air sunset deck',
      },
      {
        url: '/assets/images/home/room-ocean-suite.webp',
        alt: 'Primary master bedroom suite with pool access',
        caption: 'Primary bedroom opening directly to pool terrace',
      },
      {
        url: '/assets/images/home/hero-coastal-sanctuary.jpg',
        alt: 'Covered Swahili dining pavilion with timber dining table',
        caption: 'Alfresco dining pavilion for private meals',
      },
    ],
    highlights: [
      'Dedicated 12m private pool and sundeck',
      'Two master suites with king beds and private en-suites',
      'Dedicated host & butler throughout your stay',
      'Private poolside breakfast & sundowners included',
    ],
    policies: {
      checkInTime: '14:00',
      checkOutTime: '11:00',
      cancellation: 'Free until 17 Nov',
      smoking: 'Non-smoking indoor areas',
      pets: 'Service animals welcome upon prior notice',
    },
    priceBreakdown: {
      nightlyRate: 48000,
      taxRate: 0.16,
    },
  },
];

export const MOCK_FEATURED_ROOMS: readonly RoomSummary[] = MOCK_ROOM_DETAILS.map(
  (r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    pricePerNight: r.pricePerNight,
    area: r.area,
    bed: r.bed,
    feature: r.feature,
    imageUrl: r.imageUrl,
    imageAlt: r.imageAlt,
  })
);

export const MOCK_ROOM_LISTINGS: readonly RoomListing[] = MOCK_ROOM_DETAILS.map(
  (r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    pricePerNight: r.pricePerNight,
    area: r.area,
    bed: r.bed,
    feature: r.feature,
    imageUrl: r.imageUrl,
    imageAlt: r.imageAlt,
    amenities: r.amenities,
    availability: r.availability,
  })
);

export abstract class RoomsApi {
  abstract getFeaturedRooms(): Observable<readonly RoomSummary[]>;
  abstract getListings(): Observable<readonly RoomListing[]>;
  abstract getRoomBySlug(slug: string): Observable<RoomDetail | null>;
  abstract getRoomsByIds(ids: readonly string[]): Observable<readonly RoomDetail[]>;
  abstract checkAvailability(
    roomId: string,
    checkIn: string,
    checkOut: string
  ): Observable<{
    available: boolean;
    nightlyRate: number;
    nights: number;
    subtotal: number;
    taxes: number;
    total: number;
  }>;
}

@Injectable({
  providedIn: 'root',
})
export class MockRoomsApi implements RoomsApi {
  getFeaturedRooms(): Observable<readonly RoomSummary[]> {
    return of(MOCK_FEATURED_ROOMS);
  }

  getListings(): Observable<readonly RoomListing[]> {
    return of(MOCK_ROOM_LISTINGS);
  }

  getRoomBySlug(slug: string): Observable<RoomDetail | null> {
    const room = MOCK_ROOM_DETAILS.find((r) => r.slug === slug || r.id === slug) ?? null;
    return of(room);
  }

  getRoomsByIds(ids: readonly string[]): Observable<readonly RoomDetail[]> {
    const rooms = MOCK_ROOM_DETAILS.filter((r) => ids.includes(r.id) || ids.includes(r.slug));
    return of(rooms);
  }

  checkAvailability(
    roomId: string,
    checkIn: string,
    checkOut: string
  ): Observable<{
    available: boolean;
    nightlyRate: number;
    nights: number;
    subtotal: number;
    taxes: number;
    total: number;
  }> {
    const room = MOCK_ROOM_DETAILS.find((r) => r.id === roomId || r.slug === roomId);
    const rate = room ? room.pricePerNight : 28000;
    // Default 3 nights if diff is invalid
    const nights = 3;
    const subtotal = rate * nights;
    const taxes = Math.round(subtotal * 0.16);
    const total = subtotal + taxes;

    return of({
      available: true,
      nightlyRate: rate,
      nights,
      subtotal,
      taxes,
      total,
    });
  }
}

export const ROOMS_API = new InjectionToken<RoomsApi>('ROOMS_API', {
  providedIn: 'root',
  factory: () => new MockRoomsApi(),
});

export function provideRoomsApi(impl = MockRoomsApi): Provider {
  return {
    provide: ROOMS_API,
    useClass: impl,
  };
}
