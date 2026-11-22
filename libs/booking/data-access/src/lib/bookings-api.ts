import { Injectable, InjectionToken } from '@angular/core';
import { Observable, of } from 'rxjs';
import { DEMO_STAY_BOOKING, type StayBooking } from '@org/shared-types';

export abstract class BookingsApi {
  abstract getConfirmation(reference: string): Observable<StayBooking>;
}

/** Placeholder until the generated API client is available. */
@Injectable({ providedIn: 'root' })
export class MockBookingsApi implements BookingsApi {
  getConfirmation(): Observable<StayBooking> {
    return of(DEMO_STAY_BOOKING);
  }
}

export const BOOKINGS_API = new InjectionToken<BookingsApi>('BOOKINGS_API', {
  providedIn: 'root',
  factory: () => new MockBookingsApi(),
});
