import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  inject,
} from '@angular/core';
import { DatePipe, DecimalPipe, isPlatformBrowser } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { BOOKINGS_API } from '@org/booking-data-access';
import { BookingStepperComponent, DemoCheckInPassComponent } from '@org/booking-ui';
import { SharedUiButton } from '@org/shared-ui-button';
import type { StayBooking } from '@org/shared-types';
import { buildCalendarInvite } from './calendar-invite';

const NUMBER_WORDS = [
  'Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
];

@Component({
  selector: 'lib-booking-feature-confirmation',
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    SharedUiButton,
    BookingStepperComponent,
    DemoCheckInPassComponent,
  ],
  templateUrl: './booking-feature-confirmation.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingFeatureConfirmation {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(BOOKINGS_API);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Final step (zero-based) of the booking stepper. */
  protected readonly currentStep = 4;

  protected readonly booking = toSignal(
    this.route.paramMap.pipe(
      map((params) => params.get('reference') ?? ''),
      switchMap((reference) => this.api.getConfirmation(reference))
    )
  );

  protected readonly headline = computed(() => {
    const nights = this.booking()?.nights ?? 0;
    const word = NUMBER_WORDS[nights] ?? String(nights);
    return `${word} ${nights === 1 ? 'night' : 'nights'}.`;
  });

  protected addToCalendar(booking: StayBooking): void {
    if (!this.isBrowser) return;
    const ics = buildCalendarInvite({
      reference: booking.reference,
      summary: `Stay at Starehe House · ${booking.roomTitle}`,
      start: booking.checkIn,
      end: booking.checkOut,
      location: 'Starehe House, Diani Beach Road, Kwale County, Kenya',
    });
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `starehe-${booking.reference}.ics`;
    link.click();
    URL.revokeObjectURL(url);
  }

  /** Stand-in for a generated invoice: opens the browser print dialog. */
  protected printInvoice(): void {
    if (this.isBrowser) window.print();
  }
}
