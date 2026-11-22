import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OverlayModule } from '@angular/cdk/overlay';
import {
  addDays,
  addMonths,
  buildCalendarMonth,
  CalendarMonth,
  diffNights,
  formatDayDisplay,
  isAfter,
  isBefore,
  isSameOrBefore,
  isValidDateString,
  parseDateParts,
} from '@org/shared-util';
import { DateRangeSelection, STABLE_CLOCK } from '@org/booking-util';

@Component({
  selector: 'lib-date-range-picker',
  standalone: true,
  imports: [CommonModule, OverlayModule],
  templateUrl: './date-range-picker.component.html',
  styleUrl: './date-range-picker.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateRangePickerComponent),
      multi: true,
    },
  ],
})
export class DateRangePickerComponent implements ControlValueAccessor {
  private readonly defaultClock = inject(STABLE_CLOCK);

  // Inputs
  readonly inline = input<boolean>(false);
  readonly minDate = input<string>(this.defaultClock);
  readonly minNights = input<number>(1);
  readonly maxNights = input<number>(30);
  readonly disabledDates = input<readonly string[]>([]);
  readonly checkInLabel = input<string>('CHECK IN');
  readonly checkOutLabel = input<string>('CHECK OUT');

  // Outputs
  readonly rangeChange = output<DateRangeSelection & { nights: number }>();

  // Two-way signal models
  readonly checkIn = model<string>(this.defaultClock);
  readonly checkOut = model<string>(addDays(this.defaultClock, 3));

  // Calendar State Signals
  readonly isOpen = signal<boolean>(false);
  readonly hoveredDate = signal<string | null>(null);
  readonly focusedDate = signal<string>(this.defaultClock);
  readonly selectingState = signal<'start' | 'end'>('start');

  // Calendar views
  private readonly initialParts = parseDateParts(this.defaultClock);
  readonly currentYear = signal<number>(this.initialParts.year);
  readonly currentMonth = signal<number>(this.initialParts.month);

  // Month grids (Month 1 and Month 2 for desktop dual-view)
  readonly month1 = computed((): CalendarMonth => {
    return buildCalendarMonth(this.currentYear(), this.currentMonth());
  });

  readonly month2 = computed((): CalendarMonth => {
    const next = addMonths(this.currentYear(), this.currentMonth(), 1);
    return buildCalendarMonth(next.year, next.month);
  });

  // Computed nights
  readonly nights = computed(() => {
    const inDate = this.checkIn();
    const outDate = this.checkOut();
    if (!inDate || !outDate || !isBefore(inDate, outDate)) return 0;
    return diffNights(inDate, outDate);
  });

  readonly checkInFormatted = computed(() => {
    return this.checkIn() ? formatDayDisplay(this.checkIn()) : 'Select date';
  });

  readonly checkOutFormatted = computed(() => {
    return this.checkOut() ? formatDayDisplay(this.checkOut()) : 'Select date';
  });

  readonly liveStatusText = computed(() => {
    const n = this.nights();
    if (n > 0) return `${n} night${n > 1 ? 's' : ''} selected: ${this.checkInFormatted()} to ${this.checkOutFormatted()}`;
    if (this.checkIn()) return `Check-in ${this.checkInFormatted()} selected. Please choose check-out date.`;
    return 'Please select your check-in date.';
  });

  // ControlValueAccessor hooks
  private onChange: (val: DateRangeSelection | null) => void = () => {};
  private onTouched: () => void = () => {};
  readonly isDisabled = signal<boolean>(false);

  writeValue(val: DateRangeSelection | null): void {
    if (val && isValidDateString(val.checkIn) && isValidDateString(val.checkOut)) {
      this.checkIn.set(val.checkIn);
      this.checkOut.set(val.checkOut);
      const parts = parseDateParts(val.checkIn);
      this.currentYear.set(parts.year);
      this.currentMonth.set(parts.month);
    }
  }

  registerOnChange(fn: (val: DateRangeSelection | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }

  // Popover toggling
  toggleOpen(): void {
    if (this.isDisabled() || this.inline()) return;
    this.isOpen.update((v) => !v);
    if (this.isOpen()) {
      if (this.checkIn()) {
        const parts = parseDateParts(this.checkIn());
        this.currentYear.set(parts.year);
        this.currentMonth.set(parts.month);
        this.focusedDate.set(this.checkIn());
      }
    }
  }

  close(): void {
    this.isOpen.set(false);
    this.hoveredDate.set(null);
    this.onTouched();
  }

  // Navigation
  prevMonth(): void {
    const prev = addMonths(this.currentYear(), this.currentMonth(), -1);
    this.currentYear.set(prev.year);
    this.currentMonth.set(prev.month);
  }

  nextMonth(): void {
    const next = addMonths(this.currentYear(), this.currentMonth(), 1);
    this.currentYear.set(next.year);
    this.currentMonth.set(next.month);
  }

  // Day status helpers
  isDateDisabled(dateStr: string): boolean {
    if (isBefore(dateStr, this.minDate())) return true;
    const disabledList = this.disabledDates();
    if (disabledList && disabledList.includes(dateStr)) return true;
    return false;
  }

  isStartDate(dateStr: string): boolean {
    return this.checkIn() === dateStr;
  }

  isEndDate(dateStr: string): boolean {
    return this.checkOut() === dateStr;
  }

  isInRange(dateStr: string): boolean {
    const inDate = this.checkIn();
    const outDate = this.checkOut();
    if (!inDate || !outDate) return false;
    return isAfter(dateStr, inDate) && isBefore(dateStr, outDate);
  }

  isInHoverPreview(dateStr: string): boolean {
    const inDate = this.checkIn();
    const hDate = this.hoveredDate();
    if (!inDate || !hDate || this.selectingState() !== 'end') return false;
    if (isAfter(hDate, inDate)) {
      return isAfter(dateStr, inDate) && isSameOrBefore(dateStr, hDate);
    }
    return false;
  }

  onDayHover(dateStr: string | null): void {
    if (this.selectingState() === 'end') {
      this.hoveredDate.set(dateStr);
    }
  }

  selectDate(dateStr: string): void {
    if (this.isDateDisabled(dateStr)) return;

    if (this.selectingState() === 'start' || !this.checkIn()) {
      this.checkIn.set(dateStr);
      this.checkOut.set('');
      this.selectingState.set('end');
      this.focusedDate.set(dateStr);
    } else {
      // selecting check-out
      if (isSameOrBefore(dateStr, this.checkIn())) {
        // Reset check-in to this clicked date
        this.checkIn.set(dateStr);
        this.checkOut.set('');
        this.selectingState.set('end');
        this.focusedDate.set(dateStr);
      } else {
        const stayNights = diffNights(this.checkIn(), dateStr);
        if (stayNights < this.minNights()) return;
        this.checkOut.set(dateStr);
        this.selectingState.set('start');
        this.hoveredDate.set(null);
        this.notifyChange();
      }
    }
  }

  clearSelection(): void {
    this.checkIn.set('');
    this.checkOut.set('');
    this.selectingState.set('start');
    this.hoveredDate.set(null);
    this.onChange(null);
  }

  applySelection(): void {
    if (this.checkIn() && !this.checkOut()) {
      // Default checkout to +1 or minNights
      this.checkOut.set(addDays(this.checkIn(), this.minNights()));
    }
    this.notifyChange();
    this.close();
  }

  private notifyChange(): void {
    const inDate = this.checkIn();
    const outDate = this.checkOut();
    if (inDate && outDate && isBefore(inDate, outDate)) {
      const n = diffNights(inDate, outDate);
      const payload = { checkIn: inDate, checkOut: outDate, nights: n };
      this.onChange({ checkIn: inDate, checkOut: outDate });
      this.rangeChange.emit(payload);
    }
  }

  // Keyboard navigation
  onKeyDown(event: KeyboardEvent): void {
    const key = event.key;
    if (key === 'Escape') {
      if (this.isOpen()) {
        event.preventDefault();
        this.close();
      }
      return;
    }

    const current = this.focusedDate();
    if (!current) return;

    let targetDate = current;
    if (key === 'ArrowLeft') {
      targetDate = addDays(current, -1);
      event.preventDefault();
    } else if (key === 'ArrowRight') {
      targetDate = addDays(current, 1);
      event.preventDefault();
    } else if (key === 'ArrowUp') {
      targetDate = addDays(current, -7);
      event.preventDefault();
    } else if (key === 'ArrowDown') {
      targetDate = addDays(current, 7);
      event.preventDefault();
    } else if (key === 'PageUp') {
      const p = parseDateParts(current);
      const prev = addMonths(p.year, p.month, -1);
      targetDate = `${prev.year}-${String(prev.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
      event.preventDefault();
    } else if (key === 'PageDown') {
      const p = parseDateParts(current);
      const next = addMonths(p.year, p.month, 1);
      targetDate = `${next.year}-${String(next.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
      event.preventDefault();
    } else if (key === 'Enter' || key === ' ') {
      this.selectDate(current);
      event.preventDefault();
      return;
    }

    if (targetDate !== current) {
      this.focusedDate.set(targetDate);
      const p = parseDateParts(targetDate);
      if (p.year !== this.currentYear() || p.month !== this.currentMonth()) {
        this.currentYear.set(p.year);
        this.currentMonth.set(p.month);
      }
    }
  }
}
