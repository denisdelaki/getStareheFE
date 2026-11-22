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
import { StaySearchStore } from '@org/booking-data-access';
import { ROOMS_API, RoomDetail } from '@org/catalog-data-access';

export interface BookingAddOn {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly price: number;
}

export const AVAILABLE_EXTRAS: readonly BookingAddOn[] = [
  {
    id: 'airport-transfer',
    title: 'Airport welcome',
    description: 'Private chauffeur transfer from Ukunda Airport to Starehe House',
    price: 4500,
  },
  {
    id: 'mangrove-restoration',
    title: 'Coastal restoration',
    description: 'Plant an indigenous mangrove tree in your name with Diani Marine Trust',
    price: 1500,
  },
  {
    id: 'sunset-dhow',
    title: 'Sunset dhow sailing',
    description: '2-hour private evening dhow cruise along Diani reef with canapés',
    price: 8000,
  },
];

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
  readonly stayStore = inject(StaySearchStore);
  private readonly titleService = inject(Title);
  private readonly destroyRef = inject(DestroyRef);

  // Wizard state: 0 = Dates & guests, 1 = Room & extras, 2 = Your details, 3 = Payment
  readonly currentStep = signal<number>(0);
  readonly selectedRoom = signal<RoomDetail | null>(null);
  readonly selectedAddOnIds = signal<readonly string[]>([]);
  readonly isSubmitting = signal<boolean>(false);
  readonly paymentMethod = signal<'card' | 'mpesa' | 'apple-pay' | 'paypal' | 'hotel'>('mpesa');

  readonly extras = AVAILABLE_EXTRAS;

  // Guest Details Reactive Form
  readonly guestForm: FormGroup = this.fb.group({
    fullName: ['Denis Delaki', [Validators.required, Validators.minLength(2)]],
    email: ['denisdelaki@gmail.com', [Validators.required, Validators.email]],
    phone: ['+254 712 345 678', [Validators.required, Validators.pattern(/^\+?[0-9\s-]{9,18}$/)]],
    arrivalTime: ['14:00 - 16:00', [Validators.required]],
    specialRequests: ['Quiet room overlooking the reef, please.'],
    agreeTerms: [true, [Validators.requiredTrue]],
  });

  // M-Pesa Phone Number Form Control
  readonly mpesaPhone = signal<string>('+254 712 345 678');

  // Pricing calculations
  readonly nights = computed(() => Math.max(1, this.stayStore.nights()));

  readonly roomSubtotal = computed(() => {
    const room = this.selectedRoom();
    const rate = room ? room.pricePerNight : 28000;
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

    // Sync any query params into stayStore & room
    const qParams = this.route.snapshot.queryParams;
    if (qParams) {
      this.stayStore.syncFromQueryParams(qParams);
      const stepParam = Number(qParams['step']);
      if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= 4) {
        this.currentStep.set(stepParam - 1);
      }
    }

    const roomSlug = qParams?.['room'] || 'the-ocean-suite';
    const sub = this.roomsApi.getRoomBySlug(roomSlug).subscribe({
      next: (room) => {
        if (room) {
          this.selectedRoom.set(room);
        } else {
          // Fallback to default
          this.roomsApi.getRoomBySlug('the-ocean-suite').subscribe((fallback) => {
            this.selectedRoom.set(fallback);
          });
        }
      },
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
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
    this.isSubmitting.set(true);

    // Generate a booking reference
    const reference = 'SH-2026-0482';

    // Route to confirmation screen (matching Item 4 & Booking Confirmed design)
    setTimeout(() => {
      this.isSubmitting.set(false);
      this.router.navigate(['/booking', reference, 'confirmed']);
    }, 600);
  }
}
