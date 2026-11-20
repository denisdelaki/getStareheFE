import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaymentsFeaturePaymentStatus } from './payments-feature-payment-status';

describe('PaymentsFeaturePaymentStatus', () => {
  let component: PaymentsFeaturePaymentStatus;
  let fixture: ComponentFixture<PaymentsFeaturePaymentStatus>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsFeaturePaymentStatus],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentsFeaturePaymentStatus);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
