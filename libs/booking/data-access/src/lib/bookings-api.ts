import { Injectable, InjectionToken } from '@angular/core';
import { Observable, from, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import {
  ApiService,
  OpenAPI,
  apiRequest,
  type PublicBookingCreateRequest,
} from '@org/shared-api-client';
import { type StayBooking } from '@org/shared-types';

export abstract class BookingsApi {
  abstract getConfirmation(reference: string, accessToken?: string): Observable<StayBooking>;
  abstract createBooking(request: PublicBookingCreateRequest): Observable<StayBooking>;
}

const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

function normalizeStayTimestamp(raw: string, timeWithOffset: string): string {
  if (!raw) return '';
  return DATE_ONLY_RE.test(raw) ? `${raw}T${timeWithOffset}` : raw;
}

function mapBookingDetail(res: any): StayBooking {
  const totalMinor = res.pricing?.totalAmountMinor ?? res.totalMinor;
  const amountPaid =
    totalMinor != null ? Math.round(totalMinor / 100) : Number(res.totalAmount ?? res.amountPaid ?? 0);

  const rawCheckIn = String(res.checkIn || res.checkInDate || '');
  const rawCheckOut = String(res.checkOut || res.checkOutDate || '');

  return {
    reference: res.reference || res.bookingReference || res.id || '',
    accessToken: res.accessToken || undefined,
    roomTitle: res.roomTitle || res.roomType?.name || '',
    roomSlug: res.roomSlug || res.roomType?.slug || '',
    checkIn: normalizeStayTimestamp(rawCheckIn, '14:00:00+03:00'),
    checkOut: normalizeStayTimestamp(rawCheckOut, '11:00:00+03:00'),
    nights: Number(res.nights ?? 1),
    adults: Number(res.guests?.adults ?? res.adults ?? 1),
    amountPaid,
    cardBrand: res.paymentDetails?.cardBrand || res.cardBrand || '',
    cardLast4: res.paymentDetails?.cardLast4 || res.cardLast4 || '',
    imageUrl: res.roomType?.imageUrl || res.imageUrl || '',
    imageAlt: res.roomTitle || res.roomType?.name || '',
  };
}

@Injectable({ providedIn: 'root' })
export class HttpBookingsApi implements BookingsApi {
  getConfirmation(reference: string, accessToken?: string): Observable<StayBooking> {
    const requestPromise = accessToken
      ? apiRequest(OpenAPI, {
          method: 'GET',
          url: '/api/v1/public/bookings/{reference}',
          path: { reference },
          query: { token: accessToken },
        })
      : ApiService.apiV1PublicBookingsRetrieve(reference);

    return from(requestPromise).pipe(
      map((res: any) => {
        if (!res || (!res.reference && !res.id)) {
          throw new Error(`Booking ${reference} not found`);
        }
        return mapBookingDetail(res);
      }),
      catchError((err) => throwError(() => err))
    );
  }

  createBooking(request: PublicBookingCreateRequest): Observable<StayBooking> {
    return from(ApiService.apiV1PublicBookingsCreate(request)).pipe(
      map((res: any) => mapBookingDetail(res)),
      catchError((err) => throwError(() => err))
    );
  }
}

export const BOOKINGS_API = new InjectionToken<BookingsApi>('BOOKINGS_API', {
  providedIn: 'root',
  factory: () => new HttpBookingsApi(),
});
