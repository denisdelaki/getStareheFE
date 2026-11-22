import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  InjectionToken,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { OverlayModule } from '@angular/cdk/overlay';
import { SharedUiButton } from '@org/shared-ui-button';
import { SharedUiIcon } from '@org/shared-ui-icon';

export interface StaySearchQuery {
  readonly checkIn: string;
  readonly checkOut: string;
  readonly adults: number;
  readonly rooms: number;
  readonly category: string;
}

export const STABLE_CLOCK = new InjectionToken<Date>('STABLE_CLOCK', {
  providedIn: 'root',
  factory: () => new Date('2026-11-20T12:00:00Z'),
});

@Component({
  selector: 'lib-booking-search-bar',
  standalone: true,
  imports: [DatePipe, OverlayModule, SharedUiButton, SharedUiIcon],
  templateUrl: './booking-search-bar.component.html',
  styleUrl: './booking-search-bar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingSearchBarComponent {
  private readonly defaultClock = inject(STABLE_CLOCK);

  // Default initial values
  readonly initialCheckIn = input<Date | undefined>(undefined);
  readonly initialCheckOut = input<Date | undefined>(undefined);
  readonly initialAdults = input<number>(2);
  readonly initialRooms = input<number>(1);
  readonly initialCategory = input<string>('Rooms & suites');

  // Interactive Signals initialized with stable clock
  readonly checkInDate = model<Date>(this.defaultClock);
  readonly checkOutDate = model<Date>(
    new Date(this.defaultClock.getTime() + 3 * 24 * 60 * 60 * 1000)
  );
  readonly adultsCount = model<number>(2);
  readonly roomsCount = model<number>(1);
  readonly selectedCategory = model<string>('Rooms & suites');

  // Popover Open State
  readonly activePopover = signal<'dates' | 'guests' | 'category' | null>(null);

  // Available Categories
  readonly categories: readonly string[] = [
    'Rooms & suites',
    'Ocean suites',
    'Garden retreats',
    'Private villas',
  ];

  // Outputs
  readonly search = output<StaySearchQuery>();

  // Computed Formatted Values
  readonly formattedGuests = computed(
    () =>
      `${this.adultsCount()} adult${this.adultsCount() > 1 ? 's' : ''} · ${this.roomsCount()} room${this.roomsCount() > 1 ? 's' : ''}`
  );

  constructor() {
    // If input dates were passed, honor them
    if (this.initialCheckIn()) {
      this.checkInDate.set(this.initialCheckIn()!);
    }
    if (this.initialCheckOut()) {
      this.checkOutDate.set(this.initialCheckOut()!);
    }
  }

  togglePopover(popover: 'dates' | 'guests' | 'category'): void {
    if (this.activePopover() === popover) {
      this.activePopover.set(null);
    } else {
      this.activePopover.set(popover);
    }
  }

  closePopover(): void {
    this.activePopover.set(null);
  }

  incrementAdults(): void {
    this.adultsCount.update((v) => Math.min(10, v + 1));
  }

  decrementAdults(): void {
    this.adultsCount.update((v) => Math.max(1, v - 1));
  }

  incrementRooms(): void {
    this.roomsCount.update((v) => Math.min(5, v + 1));
  }

  decrementRooms(): void {
    this.roomsCount.update((v) => Math.max(1, v - 1));
  }

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
    this.closePopover();
  }

  setPresetDates(nights: number): void {
    const base = new Date(this.checkInDate());
    const out = new Date(base);
    out.setDate(base.getDate() + nights);
    this.checkOutDate.set(out);
    this.closePopover();
  }

  emitSearch(): void {
    const datePipe = new DatePipe('en-US');
    const query: StaySearchQuery = {
      checkIn: datePipe.transform(this.checkInDate(), 'yyyy-MM-dd') || '2026-11-20',
      checkOut: datePipe.transform(this.checkOutDate(), 'yyyy-MM-dd') || '2026-11-23',
      adults: this.adultsCount(),
      rooms: this.roomsCount(),
      category: this.selectedCategory(),
    };
    this.search.emit(query);
  }
}
