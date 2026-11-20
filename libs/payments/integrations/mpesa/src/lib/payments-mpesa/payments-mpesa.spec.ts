import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaymentsMpesa } from './payments-mpesa';

describe('PaymentsMpesa', () => {
  let component: PaymentsMpesa;
  let fixture: ComponentFixture<PaymentsMpesa>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsMpesa],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentsMpesa);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
