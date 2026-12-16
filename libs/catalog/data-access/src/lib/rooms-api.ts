import { Injectable, InjectionToken, Provider } from '@angular/core';
import { Observable, from, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ApiService } from '@org/shared-api-client';
import {
  RoomDetail,
  RoomListing,
  RoomSummary,
} from '@org/catalog-util';

export type { RoomDetail, RoomListing, RoomSummary };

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

function extractListItems(res: any): any[] {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.results)) return res.results;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

function firstRoomImage(item: any): string {
  if (typeof item.imageUrl === 'string' && item.imageUrl) return item.imageUrl;
  if (Array.isArray(item.images) && item.images.length > 0) {
    const first = item.images[0];
    if (typeof first === 'string') return first;
    if (first?.url) return first.url;
  }
  if (Array.isArray(item.photos) && item.photos.length > 0 && item.photos[0]?.url) {
    return item.photos[0].url;
  }
  return '';
}

function toGalleryImages(item: any): { url: string; alt: string; caption: string }[] {
  if (Array.isArray(item.images) && item.images.length > 0) {
    return item.images.map((img: any) =>
      typeof img === 'string'
        ? { url: img, alt: item.name || '', caption: item.name || '' }
        : { url: img.url || '', alt: img.alt || img.caption || item.name || '', caption: img.caption || item.name || '' }
    );
  }
  if (Array.isArray(item.photos) && item.photos.length > 0) {
    return item.photos.map((p: any) => ({
      url: p.url || '',
      alt: p.caption || item.name || '',
      caption: p.caption || item.name || '',
    }));
  }
  return [];
}

function toRoomDetail(item: any): RoomDetail {
  const pricePerNight = item.basePriceMinor != null
    ? Math.round(item.basePriceMinor / 100)
    : Number(item.basePrice ?? item.pricePerNight ?? 0);
  const maxOccupancy = Number(item.maxOccupancy ?? item.maxAdults ?? 2);
  const baseOccupancy = Number(item.baseOccupancy ?? maxOccupancy);
  const children = Math.max(0, maxOccupancy - baseOccupancy);

  return {
    id: item.id,
    slug: item.slug || item.id,
    title: item.name || item.title || '',
    pricePerNight,
    area: Number(item.areaSquareMeters ?? item.area ?? 0),
    bed: item.bedConfiguration || item.bed || '',
    feature: item.viewType || item.feature || '',
    view: item.viewType || item.view || '',
    imageUrl: firstRoomImage(item),
    imageAlt: item.imageAlt || item.name || '',
    description: item.shortDescription || item.description || '',
    fullDescription: item.fullDescription || item.description || '',
    amenities: Array.isArray(item.amenities) ? item.amenities : [],
    availability: item.isPublished === false ? 'sold-out' : 'available',
    capacity: {
      adults: baseOccupancy,
      children,
      totalGuests: maxOccupancy,
    },
    galleryImages: toGalleryImages(item),
    highlights: Array.isArray(item.highlights) ? item.highlights : [],
    policies: {
      checkInTime: item.policies?.checkInTime || '14:00',
      checkOutTime: item.policies?.checkOutTime || '11:00',
      cancellation: item.policies?.cancellation || '',
      smoking: item.policies?.smoking || '',
      pets: item.policies?.pets || '',
    },
    priceBreakdown: {
      nightlyRate: pricePerNight,
      taxRate: 0.16,
    },
  } as RoomDetail;
}

@Injectable({
  providedIn: 'root',
})
export class HttpRoomsApi implements RoomsApi {
  getFeaturedRooms(): Observable<readonly RoomSummary[]> {
    return from(ApiService.apiV1PublicRoomsList()).pipe(
      map((res: any) => {
        const results = extractListItems(res);
        return results.map((item: any) => {
          const detail = toRoomDetail(item);
          return {
            id: detail.id,
            slug: detail.slug,
            title: detail.title,
            pricePerNight: detail.pricePerNight,
            area: detail.area,
            bed: detail.bed,
            feature: detail.feature,
            imageUrl: detail.imageUrl,
            imageAlt: detail.imageAlt,
          };
        });
      }),
      catchError(() => of([]))
    );
  }

  getListings(): Observable<readonly RoomListing[]> {
    return from(ApiService.apiV1PublicRoomsList()).pipe(
      map((res: any) => {
        const results = extractListItems(res);
        return results.map((item: any) => {
          const detail = toRoomDetail(item);
          return {
            id: detail.id,
            slug: detail.slug,
            title: detail.title,
            pricePerNight: detail.pricePerNight,
            area: detail.area,
            bed: detail.bed,
            feature: detail.feature,
            imageUrl: detail.imageUrl,
            imageAlt: detail.imageAlt,
            amenities: detail.amenities,
            availability: detail.availability,
          };
        });
      }),
      catchError(() => of([]))
    );
  }

  getRoomBySlug(slug: string): Observable<RoomDetail | null> {
    return from(ApiService.apiV1PublicRoomsRetrieve(slug)).pipe(
      map((item: any) => {
        if (!item || !item.id) return null;
        return toRoomDetail(item);
      }),
      catchError(() => of(null))
    );
  }

  getRoomsByIds(ids: readonly string[]): Observable<readonly RoomDetail[]> {
    if (!ids || ids.length === 0) return of([]);
    return from(ApiService.apiV1PublicRoomsList()).pipe(
      map((res: any) => {
        const results = extractListItems(res);
        return results
          .filter((item: any) => ids.includes(item.id) || ids.includes(item.slug))
          .map((item: any) => toRoomDetail(item));
      }),
      catchError(() => of([]))
    );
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
    return from(
      ApiService.apiV1PublicBookingsQuoteCreate({
        roomSlug: roomId,
        checkIn,
        checkOut,
      })
    ).pipe(
      map((quote) => ({
        available: true,
        nightlyRate: Math.round((quote.pricing?.nightlyRateMinor ?? 0) / 100),
        nights: quote.nights ?? quote.pricing?.nights ?? 0,
        subtotal: Math.round((quote.pricing?.roomTotalMinor ?? 0) / 100),
        taxes: Math.round((quote.pricing?.taxMinor ?? 0) / 100),
        total: Math.round((quote.pricing?.totalAmountMinor ?? 0) / 100),
      })),
      catchError(() =>
        of({
          available: false,
          nightlyRate: 0,
          nights: 0,
          subtotal: 0,
          taxes: 0,
          total: 0,
        })
      )
    );
  }
}

export const ROOMS_API = new InjectionToken<RoomsApi>('ROOMS_API', {
  providedIn: 'root',
  factory: () => new HttpRoomsApi(),
});

export function provideRoomsApi(impl: new () => RoomsApi = HttpRoomsApi): Provider {
  return {
    provide: ROOMS_API,
    useClass: impl,
  };
}
