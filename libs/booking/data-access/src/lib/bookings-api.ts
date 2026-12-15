import { Injectable, InjectionToken } from '@angular/core';
import { Observable, from, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ApiService, type PublicBookingCreateRequest } from '@org/shared-api-client';
import { type StayBooking } from '@org/shared-types';

export abstract class BookingsApi {
  abstract getConfirmation(reference: string): Observable<StayBooking>;
  abstract createBooking(request: PublicBookingCreateRequest): Observable<StayBooking>;
}

function mapBookingDetail(res: any): StayBooking {
  const totalMinor = res.pricing?.totalAmountMinor ?? res.totalMinor;
  const amountPaid =
    totalMinor != null ? Math.round(totalMinor / 100) : Number(res.totalAmount ?? res.amountPaid ?? 0);

  return {
    reference: res.reference || res.bookingReference || res.id || '',
    roomTitle: res.roomTitle || res.roomType?.name || '',
    roomSlug: res.roomSlug || res.roomType?.slug || '',
    checkIn: res.checkIn || res.checkInDate || '',
    checkOut: res.checkOut || res.checkOutDate || '',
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
  getConfirmation(reference: string): Observable<StayBooking> {
    return from(ApiService.apiV1PublicBookingsRetrieve(reference)).pipe(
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
