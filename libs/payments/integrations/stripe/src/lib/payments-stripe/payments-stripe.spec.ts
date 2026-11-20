import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaymentsStripe } from './payments-stripe';

describe('PaymentsStripe', () => {
  let component: PaymentsStripe;
  let fixture: ComponentFixture<PaymentsStripe>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsStripe],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentsStripe);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
