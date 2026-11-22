import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OverlayModule } from '@angular/cdk/overlay';
import { SharedUiButton } from '@org/shared-ui-button';
import { SharedUiIcon } from '@org/shared-ui-icon';
import { STABLE_CLOCK, StaySearchQuery, DateRangeSelection } from '@org/booking-util';
import { DateRangePickerComponent } from '../date-range-picker/date-range-picker.component';

export { STABLE_CLOCK } from '@org/booking-util';
export type { StaySearchQuery } from '@org/booking-util';

@Component({
  selector: 'lib-booking-search-bar',
  standalone: true,
  imports: [
    CommonModule,
    OverlayModule,
    SharedUiButton,
    SharedUiIcon,
    DateRangePickerComponent,
  ],
  templateUrl: './booking-search-bar.component.html',
  styleUrl: './booking-search-bar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingSearchBarComponent {
  private readonly defaultClock = inject(STABLE_CLOCK);

  // Default initial values
  readonly initialCheckIn = input<string | undefined>(undefined);
  readonly initialCheckOut = input<string | undefined>(undefined);
  readonly initialAdults = input<number>(2);
  readonly initialRooms = input<number>(1);
  readonly initialCategory = input<string>('Rooms & suites');

  // Interactive Signals initialized with stable clock
  readonly checkIn = model<string>(this.defaultClock);
  readonly checkOut = model<string>('2026-11-23');
  readonly adultsCount = model<number>(2);
  readonly roomsCount = model<number>(1);
  readonly selectedCategory = model<string>('Rooms & suites');

  // Popover Open State for Guests & Category
  readonly activePopover = signal<'guests' | 'category' | null>(null);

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
    if (this.initialCheckIn()) {
      this.checkIn.set(this.initialCheckIn()!);
    }
    if (this.initialCheckOut()) {
      this.checkOut.set(this.initialCheckOut()!);
    }
  }

  togglePopover(popover: 'guests' | 'category'): void {
    if (this.activePopover() === popover) {
      this.activePopover.set(null);
    } else {
      this.activePopover.set(popover);
    }
  }

  closePopover(): void {
    this.activePopover.set(null);
  }

  onRangeChange(range: DateRangeSelection): void {
    this.checkIn.set(range.checkIn);
    this.checkOut.set(range.checkOut);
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

  emitSearch(): void {
    const query: StaySearchQuery = {
      checkIn: this.checkIn(),
      checkOut: this.checkOut(),
      adults: this.adultsCount(),
      rooms: this.roomsCount(),
      category: this.selectedCategory(),
    };
    this.search.emit(query);
  }
}
