import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DatePipe, DecimalPipe, isPlatformBrowser } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, combineLatest, of, switchMap } from 'rxjs';
import { BOOKINGS_API } from '@org/booking-data-access';
import { BookingStepperComponent, DemoCheckInPassComponent } from '@org/booking-ui';
import { TenantConfigService, withTenantPrefix } from '@org/shared-tenant';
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
    RouterLink,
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
  private readonly tenantConfig = inject(TenantConfigService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Final step (zero-based) of the booking stepper. */
  protected readonly currentStep = 4;
  protected readonly loadError = signal<string | null>(null);
  protected readonly memberRoute = computed(() => withTenantPrefix('/member'));
  protected readonly homeRoute = computed(() => withTenantPrefix('/'));

  protected readonly booking = toSignal(
    combineLatest([this.route.paramMap, this.route.queryParamMap]).pipe(
      switchMap(([params, queryParams]) => {
        const reference = params.get('reference') ?? '';
        const token = queryParams.get('token') ?? undefined;
        this.loadError.set(null);
        return this.api.getConfirmation(reference, token).pipe(
          catchError(() => {
            this.loadError.set('We could not load this booking confirmation.');
            return of(null);
          })
        );
      })
    )
  );

  protected readonly headline = computed(() => {
    const nights = this.booking()?.nights ?? 0;
    const word = NUMBER_WORDS[nights] ?? String(nights);
    return `${word} ${nights === 1 ? 'night' : 'nights'}.`;
  });

  protected addToCalendar(booking: StayBooking): void {
    if (!this.isBrowser) return;
    const propertyName = this.tenantConfig.tenant().name || 'Starehe House';
    const ics = buildCalendarInvite({
      reference: booking.reference,
      summary: `Stay at ${propertyName} · ${booking.roomTitle}`,
      start: booking.checkIn,
      end: booking.checkOut,
      location: propertyName,
    });
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `reservation-${booking.reference}.ics`;
    link.click();
    URL.revokeObjectURL(url);
  }

  /** Stand-in for a generated invoice: opens the browser print dialog. */
  protected printInvoice(): void {
    if (this.isBrowser) window.print();
  }
}
