import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaymentsUi } from './payments-ui';

describe('PaymentsUi', () => {
  let component: PaymentsUi;
  let fixture: ComponentFixture<PaymentsUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsUi],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentsUi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
