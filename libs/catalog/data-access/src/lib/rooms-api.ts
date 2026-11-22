import { Injectable, InjectionToken, Provider } from '@angular/core';
import { Observable, of } from 'rxjs';
import type { RoomListing, RoomSummary } from '@org/catalog-util';

export type { RoomListing, RoomSummary } from '@org/catalog-util';

export const MOCK_FEATURED_ROOMS: readonly RoomSummary[] = [
  {
    id: 'room-1',
    slug: 'the-ocean-suite',
    title: 'The Ocean Suite',
    pricePerNight: 28000,
    area: 60,
    bed: 'King bed',
    feature: 'Ocean view',
    imageUrl: '/assets/images/home/room-ocean-suite.webp',
    imageAlt:
      'The Ocean Suite bedroom with canopy bed and panoramic ocean views',
  },
  {
    id: 'room-2',
    slug: 'the-garden-retreat',
    title: 'The Garden Retreat',
    pricePerNight: 22000,
    area: 45,
    bed: 'King bed',
    feature: 'Garden view',
    imageUrl: '/assets/images/home/room-garden-retreat.jpg',
    imageAlt:
      'The Garden Retreat carved stone room opening to lush coastal gardens',
  },
  {
    id: 'room-3',
    slug: 'the-pool-villa',
    title: 'The Pool Villa',
    pricePerNight: 48000,
    area: 110,
    bed: '2 bedrooms',
    feature: 'Private pool',
    imageUrl: '/assets/images/home/room-pool-villa.jpg',
    imageAlt:
      'The Pool Villa with private lap pool, sun terrace, and evening lighting',
  },
];

export const MOCK_ROOM_LISTINGS: readonly RoomListing[] = [
  {
    ...MOCK_FEATURED_ROOMS[0],
    amenities: ['Wi-Fi', 'Breakfast', 'Air conditioning'],
    availability: 'available',
  },
  {
    ...MOCK_FEATURED_ROOMS[1],
    amenities: ['Wi-Fi', 'Breakfast', 'Air conditioning'],
    availability: 'available',
  },
  {
    ...MOCK_FEATURED_ROOMS[2],
    bed: '2 beds',
    amenities: ['Wi-Fi', 'Breakfast', 'Air conditioning'],
    availability: 'available',
  },
];

export abstract class RoomsApi {
  abstract getFeaturedRooms(): Observable<readonly RoomSummary[]>;
  abstract getListings(): Observable<readonly RoomListing[]>;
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
