import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import {
  MockPaymentsApi,
  PAYMENTS_API,
  type PaymentResult,
} from '@org/payments-data-access';
import { PaymentsFeatureCheckout } from './payments-feature-checkout';

class InstantPaymentsApi extends MockPaymentsApi {
  override payOrder() {
    return of<PaymentResult>({ status: 'paid', receiptId: 'RCP-test' });
  }
}

describe('PaymentsFeatureCheckout', () => {
  let fixture: ComponentFixture<PaymentsFeatureCheckout>;
  const el = () => fixture.nativeElement as HTMLElement;
  const text = () => el().textContent?.replace(/\s+/g, ' ') ?? '';
  const type = (selector: string, value: string) => {
    const input = el().querySelector(selector) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const payButton = () => el().querySelector('button[type="submit"]') as HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsFeatureCheckout],
      providers: [provideRouter([]), { provide: PAYMENTS_API, useClass: InstantPaymentsApi }],
    }).compileComponents();
    fixture = TestBed.createComponent(PaymentsFeatureCheckout);
    fixture.detectChanges();
  });

  it('renders the M-Pesa payment screen and order summary', () => {
    expect(text()).toContain('Your table. Your time.');
    expect(text()).toContain('Pay for your order');
    expect(text()).toContain('Pay KES 5,040');
    expect(text()).toContain('Secure mobile money · No card details required');
    expect(text()).toContain('Your dining order');
    expect(text()).toContain('Room delivery · Suite 204');
    expect(text()).toContain('Grilled catch × 1');
    expect(text()).toContain('KES 2,400');
    expect(text()).toContain('Garden bowl × 1');
    expect(text()).toContain('KES 1,600');
    expect(text()).toContain('Subtotal');
    expect(text()).toContain('KES 4,000');
    expect(text()).toContain('Taxes (16%)');
    expect(text()).toContain('KES 640');
    expect(text()).toContain('Tip (10%)');
    expect(text()).toContain('KES 400');
    expect(text()).toContain('Total');
    expect(text()).toContain('KES 5,040');
    expect(el().querySelector<HTMLInputElement>('#mpesa-phone')?.value).toBe('+254 712 345 678');
  });

  it('selects M-Pesa by default and switches methods', () => {
    const radios = [...el().querySelectorAll<HTMLInputElement>('input[name="payment-method"]')];
    expect(radios.map((r) => r.checked)).toEqual([false, true, false, false]);

    radios[0].dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(text()).toContain('You’ll enter your card details securely on the next step.');
    expect(el().querySelector('#mpesa-phone')).toBeNull();
  });

  it('disables payment while the M-Pesa number is invalid', () => {
    type('#mpesa-phone', '0712');
    expect(payButton().disabled).toBe(true);
    expect(text()).toContain('Enter a Kenyan mobile number');
  });

  it('applies a valid promo code to the total and rejects an invalid one', () => {
    type('#promo-code', 'nope');
    (el().querySelector('button.h-12') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(text()).toContain('That code isn’t valid.');

    type('#promo-code', 'STAREHE10');
    (el().querySelector('button.h-12') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(text()).toContain('10% off applied.');
    expect(text()).toContain('Pay KES 4,640');
  });

  it('pays and continues to order tracking', () => {
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    payButton().click();
    expect(navigate).toHaveBeenCalledWith(['/order', 'SH-1048', 'tracking']);
  });
});
