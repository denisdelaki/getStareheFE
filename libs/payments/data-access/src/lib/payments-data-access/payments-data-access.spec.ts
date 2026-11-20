import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaymentsDataAccess } from './payments-data-access';

describe('PaymentsDataAccess', () => {
  let component: PaymentsDataAccess;
  let fixture: ComponentFixture<PaymentsDataAccess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsDataAccess],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentsDataAccess);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
