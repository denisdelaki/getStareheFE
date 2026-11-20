import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaymentsFeatureCheckout } from './payments-feature-checkout';

describe('PaymentsFeatureCheckout', () => {
  let component: PaymentsFeatureCheckout;
  let fixture: ComponentFixture<PaymentsFeatureCheckout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsFeatureCheckout],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentsFeatureCheckout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
