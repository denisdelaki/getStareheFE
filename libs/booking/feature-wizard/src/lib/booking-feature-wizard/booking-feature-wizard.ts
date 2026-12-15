import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import {
  BookingStepperComponent,
  DateRangePickerComponent,
} from '@org/booking-ui';
import { BOOKINGS_API, StaySearchStore } from '@org/booking-data-access';
import { ROOMS_API, RoomDetail } from '@org/catalog-data-access';

export interface BookingAddOn {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly price: number;
}

@Component({
  selector: 'lib-booking-feature-wizard',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    DecimalPipe,
    BookingStepperComponent,
    DateRangePickerComponent,
  ],
  templateUrl: './booking-feature-wizard.html',
  styleUrl: './booking-feature-wizard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingFeatureWizard implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly roomsApi = inject(ROOMS_API);
  private readonly bookingsApi = inject(BOOKINGS_API);
  readonly stayStore = inject(StaySearchStore);
  private readonly titleService = inject(Title);
  private readonly destroyRef = inject(DestroyRef);

  // Wizard state: 0 = Dates & guests, 1 = Room & extras, 2 = Your details, 3 = Payment
  readonly currentStep = signal<number>(0);
  readonly selectedRoom = signal<RoomDetail | null>(null);
  readonly selectedAddOnIds = signal<readonly string[]>([]);
  readonly isSubmitting = signal<boolean>(false);
  readonly submitError = signal<string | null>(null);
  readonly paymentMethod = signal<'card' | 'mpesa' | 'apple-pay' | 'paypal' | 'hotel'>('mpesa');

  readonly extras: readonly BookingAddOn[] = [];

  // Guest Details Reactive Form (no hardcoded mock persona)
  readonly guestForm: FormGroup = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s-]{9,18}$/)]],
    arrivalTime: ['14:00 - 16:00', [Validators.required]],
    specialRequests: [''],
    agreeTerms: [false, [Validators.requiredTrue]],
  });

  // M-Pesa Phone Number Form Control
  readonly mpesaPhone = signal<string>('');

  // Pricing calculations
  readonly nights = computed(() => Math.max(1, this.stayStore.nights()));

  readonly roomSubtotal = computed(() => {
    const room = this.selectedRoom();
    const rate = room ? room.pricePerNight : 0;
    return rate * this.nights();
  });

  readonly extrasSubtotal = computed(() => {
    const selectedIds = this.selectedAddOnIds();
    return this.extras
      .filter((e) => selectedIds.includes(e.id))
      .reduce((sum, e) => sum + e.price, 0);
  });

  readonly combinedSubtotal = computed(() => this.roomSubtotal() + this.extrasSubtotal());
  readonly taxes = computed(() => Math.round(this.combinedSubtotal() * 0.16));
  readonly total = computed(() => this.combinedSubtotal() + this.taxes());

  ngOnInit(): void {
    this.titleService.setTitle('Reserve your stay · Starehe House');

    const qParams = this.route.snapshot.queryParams;
    if (qParams) {
      this.stayStore.syncFromQueryParams(qParams);
      const stepParam = Number(qParams['step']);
      if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= 4) {
        this.currentStep.set(stepParam - 1);
      }
    }

    const roomSlug = qParams?.['room'];
    if (roomSlug) {
      const sub = this.roomsApi.getRoomBySlug(roomSlug).subscribe({
        next: (room) => this.selectedRoom.set(room),
      });
      this.destroyRef.onDestroy(() => sub.unsubscribe());
    } else {
      const sub = this.roomsApi.getListings().subscribe({
        next: (rooms) => {
          if (rooms.length > 0) {
            const detailSub = this.roomsApi.getRoomBySlug(rooms[0].slug).subscribe({
              next: (detail) => this.selectedRoom.set(detail),
            });
            this.destroyRef.onDestroy(() => detailSub.unsubscribe());
          }
        },
      });
      this.destroyRef.onDestroy(() => sub.unsubscribe());
    }
  }

  setStep(stepIndex: number): void {
    if (stepIndex < 0 || stepIndex > 3) return;
    this.currentStep.set(stepIndex);
  }

  nextStep(): void {
    if (this.currentStep() === 2) {
      if (this.guestForm.invalid) {
        this.guestForm.markAllAsTouched();
        return;
      }
    }
    this.currentStep.update((s) => Math.min(3, s + 1));
  }

  prevStep(): void {
    this.currentStep.update((s) => Math.max(0, s - 1));
  }

  toggleAddOn(id: string): void {
    this.selectedAddOnIds.update((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
    );
  }

  isAddOnSelected(id: string): boolean {
    return this.selectedAddOnIds().includes(id);
  }

  selectPaymentMethod(method: 'card' | 'mpesa' | 'apple-pay' | 'paypal' | 'hotel'): void {
    this.paymentMethod.set(method);
  }

  submitBooking(): void {
    if (this.isSubmitting()) return;
    const room = this.selectedRoom();
    if (!room) {
      this.submitError.set('Please select a room before submitting.');
      return;
    }

    this.isSubmitting.set(true);
    this.submitError.set(null);

    const formVal = this.guestForm.value;
    const nameParts = String(formVal.fullName || '').trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const sub = this.bookingsApi
      .createBooking({
        roomSlug: room.slug,
        checkIn: this.stayStore.checkIn(),
        checkOut: this.stayStore.checkOut(),
        guests: {
          adults: this.stayStore.adults(),
          children: 0,
        },
        guestDetails: {
          firstName,
          lastName,
          email: formVal.email,
          phone: formVal.phone,
          specialRequests: formVal.specialRequests || undefined,
        },
        payment: {
          method: this.paymentMethod(),
          phone: this.mpesaPhone() || formVal.phone,
        },
      })
      .subscribe({
        next: (booking) => {
          this.isSubmitting.set(false);
          this.router.navigate(['/booking', booking.reference, 'confirmed']);
        },
        error: () => {
          this.isSubmitting.set(false);
          this.submitError.set('Could not complete your booking. Please try again.');
        },
      });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }
}
