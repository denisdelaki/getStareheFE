import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { PaymentsFeaturePaymentStatus } from './payments-feature-payment-status';

describe('PaymentsFeaturePaymentStatus', () => {
  let component: PaymentsFeaturePaymentStatus;
  let fixture: ComponentFixture<PaymentsFeaturePaymentStatus>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsFeaturePaymentStatus],
      providers: [provideRouter([])],
    }).compileComponents();

    router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(PaymentsFeaturePaymentStatus);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and render warning eyebrow and copy', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('PAYMENT NOT COMPLETED');
    expect(fixture.nativeElement.textContent).toContain('A small pause in your plans.');
  });

  it('handles Try again action', () => {
    component.tryAgain();
    expect(router.navigate).toHaveBeenCalledWith(['/booking/checkout']);
  });

  it('handles Use M-Pesa action', () => {
    component.useMpesa();
    expect(router.navigate).toHaveBeenCalledWith(['/booking/checkout'], {
      queryParams: { method: 'mpesa' },
    });
  });
});
