import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map, switchMap } from 'rxjs';
import {
  PAYMENTS_API,
  type PaymentMethod,
  type PromoResult,
} from '@org/payments-data-access';
import { SharedUiButton } from '@org/shared-ui-button';
import { priceOrder } from '@org/shared-types';

interface MethodOption {
  readonly id: PaymentMethod;
  readonly label: string;
}

/** Copy for each method. Only M-Pesa is in the Figma; the others are placeholders. */
const METHOD_COPY: Record<PaymentMethod, { helper: readonly string[]; caption: string }> = {
  mpesa: {
    helper: [
      'A secure payment request will be sent to your phone.',
      'Enter your M-Pesa PIN on your device to complete your order.',
    ],
    caption: 'Secure mobile money · No card details required',
  },
  card: {
    helper: ['You’ll enter your card details securely on the next step.'],
    caption: 'Secure card payment',
  },
  paypal: {
    helper: ['You’ll be taken to PayPal to approve this payment.'],
    caption: 'Secure payment via PayPal',
  },
  'room-charge': {
    helper: ['This order will be added to your room account and settled at check-out.'],
    caption: 'Charged to your room account',
  },
};

const MPESA_PATTERN = /^\+254\s?\d{3}\s?\d{3}\s?\d{3}$/;

@Component({
  selector: 'lib-payments-feature-checkout',
  standalone: true,
  imports: [DecimalPipe, SharedUiButton],
  templateUrl: './payments-feature-checkout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentsFeatureCheckout {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(PAYMENTS_API);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly methods: readonly MethodOption[] = [
    { id: 'card', label: 'Card' },
    { id: 'mpesa', label: 'M-Pesa' },
    { id: 'paypal', label: 'PayPal' },
    { id: 'room-charge', label: 'Charge to room' },
  ];

  protected readonly order = toSignal(
    this.route.paramMap.pipe(
      map((params) => params.get('orderId') ?? ''),
      switchMap((orderId) => this.api.getCheckoutOrder(orderId))
    )
  );

  protected readonly method = signal<PaymentMethod>('mpesa');
  protected readonly phone = signal('');
  protected readonly promoInput = signal('');
  protected readonly promo = signal<PromoResult | null>(null);
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly copy = computed(() => METHOD_COPY[this.method()]);
  protected readonly phoneValid = computed(() => MPESA_PATTERN.test(this.phone().trim()));

  protected readonly totals = computed(() => {
    const order = this.order();
    if (!order) return null;
    const base = priceOrder(order);
    const discount = Math.round(base.subtotal * (this.promo()?.discountRate ?? 0));
    return { ...base, discount, total: base.total - discount };
  });

  protected readonly canPay = computed(
    () =>
      !!this.order() &&
      !this.submitting() &&
      (this.method() !== 'mpesa' || this.phoneValid())
  );

  protected onPhoneInput(event: Event): void {
    this.phone.set((event.target as HTMLInputElement).value);
  }

  protected onPromoInput(event: Event): void {
    this.promoInput.set((event.target as HTMLInputElement).value);
    this.promo.set(null);
  }

  protected applyPromo(): void {
    const code = this.promoInput().trim();
    if (!code) {
      this.promo.set({ valid: false, discountRate: 0, message: 'Enter a code to apply.' });
      return;
    }
    this.api
      .validatePromo(code)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => this.promo.set(result));
  }

  protected pay(): void {
    const order = this.order();
    const totals = this.totals();
    if (!order || !totals || !this.canPay()) return;

    this.submitting.set(true);
    this.error.set(null);

    this.api
      .payOrder({
        orderId: order.id,
        method: this.method(),
        amount: totals.total,
        mpesaPhone: this.method() === 'mpesa' ? this.phone().trim() : undefined,
        promoCode: this.promo()?.valid ? this.promoInput().trim() : undefined,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => void this.router.navigate(['/order', order.trackingToken || order.id, 'tracking']),
        error: () => {
          this.submitting.set(false);
          this.error.set('We couldn’t complete the payment. Please try again.');
        },
      });
  }
}
