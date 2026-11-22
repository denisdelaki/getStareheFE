import { computed, inject, Injectable, signal } from '@angular/core';
import {
  addDays,
  diffNights,
  formatDayDisplay,
  isBefore,
  isValidDateString,
} from '@org/shared-util';
import { STABLE_CLOCK, StaySearchQuery } from '@org/booking-util';

@Injectable({
  providedIn: 'root',
})
export class StaySearchStore {
  private readonly defaultClock = inject(STABLE_CLOCK);

  // Core State Signals
  readonly checkIn = signal<string>(this.defaultClock);
  readonly checkOut = signal<string>(addDays(this.defaultClock, 3));
  readonly adults = signal<number>(2);
  readonly children = signal<number>(0);
  readonly rooms = signal<number>(1);
  readonly category = signal<string>('Rooms & suites');

  // Computed Properties
  readonly nights = computed(() => diffNights(this.checkIn(), this.checkOut()));

  readonly isValid = computed(() => {
    return (
      isValidDateString(this.checkIn()) &&
      isValidDateString(this.checkOut()) &&
      isBefore(this.checkIn(), this.checkOut()) &&
      this.nights() >= 1 &&
      this.adults() >= 1 &&
      this.rooms() >= 1
    );
  });

  readonly checkInDisplay = computed(() => formatDayDisplay(this.checkIn()));
  readonly checkOutDisplay = computed(() => formatDayDisplay(this.checkOut()));

  readonly stayRangeDisplay = computed(() => {
    const n = this.nights();
    const nightLabel = n === 1 ? 'night' : 'nights';
    return `${this.checkInDisplay()} — ${this.checkOutDisplay()} (${n} ${nightLabel})`;
  });

  readonly formattedGuests = computed(() => {
    const a = this.adults();
    const c = this.children();
    const r = this.rooms();
    const adultPart = `${a} adult${a > 1 ? 's' : ''}`;
    const childPart = c > 0 ? `, ${c} child${c > 1 ? 'ren' : ''}` : '';
    const roomPart = `${r} room${r > 1 ? 's' : ''}`;
    return `${adultPart}${childPart} · ${roomPart}`;
  });

  readonly queryParams = computed((): Record<string, string> => ({
    checkIn: this.checkIn(),
    checkOut: this.checkOut(),
    adults: String(this.adults()),
    ...(this.children() > 0 ? { children: String(this.children()) } : {}),
    rooms: String(this.rooms()),
    category: this.category(),
  }));

  readonly asQuery = computed((): StaySearchQuery => ({
    checkIn: this.checkIn(),
    checkOut: this.checkOut(),
    adults: this.adults(),
    children: this.children(),
    rooms: this.rooms(),
    category: this.category(),
  }));

  // State Mutators
  setCheckIn(newCheckIn: string): void {
    if (!isValidDateString(newCheckIn)) return;
    this.checkIn.set(newCheckIn);

    // If checkIn is on or after current checkOut, bump checkOut automatically to maintain valid stay
    if (!isBefore(newCheckIn, this.checkOut())) {
      this.checkOut.set(addDays(newCheckIn, 1));
    }
  }

  setCheckOut(newCheckOut: string): void {
    if (!isValidDateString(newCheckOut)) return;
    if (isBefore(this.checkIn(), newCheckOut)) {
      this.checkOut.set(newCheckOut);
    }
  }

  setDateRange(checkIn: string, checkOut: string): void {
    if (!isValidDateString(checkIn) || !isValidDateString(checkOut)) return;
    this.checkIn.set(checkIn);
    this.checkOut.set(checkOut);
  }

  setGuests(adults: number, children = 0): void {
    this.adults.set(Math.max(1, Math.min(10, adults)));
    this.children.set(Math.max(0, Math.min(10, children)));
  }

  setRooms(rooms: number): void {
    this.rooms.set(Math.max(1, Math.min(5, rooms)));
  }

  setCategory(category: string): void {
    if (category?.trim()) {
      this.category.set(category.trim());
    }
  }

  /**
   * Hydrates state from URL query parameters (e.g. on navigation or page reload).
   */
  syncFromQueryParams(params: Record<string, unknown>): void {
    if (!params) return;

    const checkInParam = typeof params['checkIn'] === 'string' ? params['checkIn'] : undefined;
    const checkOutParam = typeof params['checkOut'] === 'string' ? params['checkOut'] : undefined;

    if (checkInParam && isValidDateString(checkInParam)) {
      this.checkIn.set(checkInParam);
    }

    if (checkOutParam && isValidDateString(checkOutParam)) {
      if (checkInParam && isBefore(checkInParam, checkOutParam)) {
        this.checkOut.set(checkOutParam);
      } else if (!checkInParam && isBefore(this.checkIn(), checkOutParam)) {
        this.checkOut.set(checkOutParam);
      }
    }

    const adultsParam = Number(params['adults']);
    if (!isNaN(adultsParam) && adultsParam >= 1) {
      this.adults.set(Math.min(10, adultsParam));
    }

    const childrenParam = Number(params['children']);
    if (!isNaN(childrenParam) && childrenParam >= 0) {
      this.children.set(Math.min(10, childrenParam));
    }

    const roomsParam = Number(params['rooms']);
    if (!isNaN(roomsParam) && roomsParam >= 1) {
      this.rooms.set(Math.min(5, roomsParam));
    }

    const categoryParam = typeof params['category'] === 'string' ? params['category'] : undefined;
    if (categoryParam?.trim()) {
      this.category.set(categoryParam.trim());
    }
  }

  reset(): void {
    this.checkIn.set(this.defaultClock);
    this.checkOut.set(addDays(this.defaultClock, 3));
    this.adults.set(2);
    this.children.set(0);
    this.rooms.set(1);
    this.category.set('Rooms & suites');
  }
}
