import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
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
import { Subscription } from 'rxjs';
import {
  BookingStepperComponent,
  DateRangePickerComponent,
} from '@org/booking-ui';
import { BOOKINGS_API, StaySearchStore } from '@org/booking-data-access';
import { ROOMS_API, RoomDetail, RoomListing } from '@org/catalog-data-access';
import { TenantConfigService, withTenantPrefix } from '@org/shared-tenant';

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
  private readonly tenantConfig = inject(TenantConfigService);
  readonly stayStore = inject(StaySearchStore);
  private readonly titleService = inject(Title);
  private readonly destroyRef = inject(DestroyRef);

  readonly tenant = this.tenantConfig.tenant;
  readonly stayRoute = computed(() => withTenantPrefix('/stay'));

  // Wizard state: 0 = Dates & guests, 1 = Room & extras, 2 = Your details, 3 = Payment
  readonly currentStep = signal<number>(0);
  readonly availableRooms = signal<readonly RoomListing[]>([]);
  readonly selectedRoom = signal<RoomDetail | null>(null);
  readonly selectedAddOnIds = signal<readonly string[]>([]);
  readonly isSubmitting = signal<boolean>(false);
  readonly submitError = signal<string | null>(null);
  readonly paymentMethod = signal<'card' | 'mpesa' | 'apple-pay' | 'paypal' | 'hotel'>('mpesa');
  readonly liveQuote = signal<{
    nightlyRate: number;
    nights: number;
    subtotal: number;
    taxes: number;
    total: number;
  } | null>(null);

  private requestedRoomSlug = signal<string | null>(null);
  private listingsSub: Subscription | null = null;
  private detailSub: Subscription | null = null;
  private quoteSub: Subscription | null = null;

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
    const q = this.liveQuote();
    if (q && q.total > 0) return q.subtotal;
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

  readonly taxes = computed(() => {
    const q = this.liveQuote();
    if (q && q.total > 0 && q.subtotal > 0) {
      if (this.extrasSubtotal() === 0) {
        return q.taxes;
      }
      const effectiveRate = q.taxes / q.subtotal;
      return Math.round(this.combinedSubtotal() * effectiveRate);
    }
    const rate = this.selectedRoom()?.priceBreakdown?.taxRate ?? 0.16;
    return Math.round(this.combinedSubtotal() * rate);
  });

  readonly taxPercent = computed(() => {
    const sub = this.combinedSubtotal();
    if (sub > 0 && this.liveQuote()?.total) {
      return Math.round((this.taxes() / sub) * 100);
    }
    return Math.round((this.selectedRoom()?.priceBreakdown?.taxRate ?? 0.16) * 100);
  });

  readonly total = computed(() => this.combinedSubtotal() + this.taxes());

  constructor() {
    effect(() => {
      // Re-fetch rooms whenever active tenant changes
      this.tenantConfig.tenantId();
      const targetSlug = this.requestedRoomSlug();
      this.loadTenantRooms(targetSlug);
    });

    effect(() => {
      const room = this.selectedRoom();
      const checkIn = this.stayStore.checkIn();
      const checkOut = this.stayStore.checkOut();
      this.quoteSub?.unsubscribe();
      this.liveQuote.set(null);

      if (!room || !checkIn || !checkOut || typeof this.roomsApi.checkAvailability !== 'function') {
        return;
      }
      this.quoteSub = this.roomsApi.checkAvailability(room.slug, checkIn, checkOut).subscribe({
        next: (quote) => {
          if (quote && quote.available && quote.total > 0) {
            this.liveQuote.set(quote);
          }
        },
        error: () => {
          // Keep preview computation if quote request fails
        },
      });
    });

    this.destroyRef.onDestroy(() => {
      this.listingsSub?.unsubscribe();
      this.detailSub?.unsubscribe();
      this.quoteSub?.unsubscribe();
    });
  }

  ngOnInit(): void {
    this.titleService.setTitle(`Reserve your stay · ${this.tenant().name || 'Starehe'}`);

    const qParams = this.route.snapshot.queryParams;
    if (qParams) {
      this.stayStore.syncFromQueryParams(qParams);
      const stepParam = Number(qParams['step']);
      if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= 4) {
        this.currentStep.set(stepParam - 1);
      }
      if (typeof qParams['room'] === 'string' && qParams['room'].trim()) {
        this.requestedRoomSlug.set(qParams['room'].trim());
      }
    }
  }

  private loadTenantRooms(preferredSlug: string | null): void {
    this.listingsSub?.unsubscribe();
    this.detailSub?.unsubscribe();

    this.listingsSub = this.roomsApi.getListings().subscribe({
      next: (rooms) => {
        this.availableRooms.set(rooms);
        const slugToLoad =
          preferredSlug && rooms.some((r) => r.slug === preferredSlug)
            ? preferredSlug
            : preferredSlug || rooms[0]?.slug || null;

        if (!slugToLoad) {
          this.selectedRoom.set(null);
          return;
        }
        this.selectRoomBySlug(slugToLoad);
      },
      error: () => {
        this.availableRooms.set([]);
        if (preferredSlug) {
          this.selectRoomBySlug(preferredSlug);
        }
      },
    });
  }

  selectRoomBySlug(slug: string): void {
    this.detailSub?.unsubscribe();
    this.detailSub = this.roomsApi.getRoomBySlug(slug).subscribe({
      next: (detail) => {
        if (detail) {
          this.selectedRoom.set(detail);
        }
      },
    });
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
    if (this.guestForm.invalid) {
      this.guestForm.markAllAsTouched();
      this.currentStep.set(2);
      this.submitError.set('Please complete all required guest details before confirming.');
      return;
    }
    const room = this.selectedRoom();
    if (!room) {
      this.submitError.set('Please select a room before submitting.');
      return;
    }

    this.isSubmitting.set(true);
    this.submitError.set(null);

    const formVal = this.guestForm.value;
    const nameParts = String(formVal.fullName || '').trim().split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] || 'Guest';
    const lastName = nameParts.slice(1).join(' ') || firstName;

    const sub = this.bookingsApi
      .createBooking({
        roomSlug: room.slug,
        checkIn: this.stayStore.checkIn(),
        checkOut: this.stayStore.checkOut(),
        guests: {
          adults: this.stayStore.adults(),
          children: this.stayStore.children(),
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
          this.router.navigate([withTenantPrefix('/booking'), booking.reference, 'confirmed'], {
            queryParams: booking.accessToken ? { token: booking.accessToken } : undefined,
          });
        },
        error: (err: any) => {
          this.isSubmitting.set(false);
          const apiErr = err?.body?.error;
          const fieldMsg =
            Array.isArray(apiErr?.fields) && apiErr.fields[0]?.message
              ? `${apiErr.fields[0].path ? apiErr.fields[0].path + ': ' : ''}${apiErr.fields[0].message}`
              : null;
          this.submitError.set(
            fieldMsg ||
              apiErr?.message ||
              err?.message ||
              'Could not complete your booking. Please try again.'
          );
        },
      });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }
}
