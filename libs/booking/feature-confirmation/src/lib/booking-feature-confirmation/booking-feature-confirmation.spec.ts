import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BookingFeatureConfirmation } from './booking-feature-confirmation';

describe('BookingFeatureConfirmation', () => {
  let component: BookingFeatureConfirmation;
  let fixture: ComponentFixture<BookingFeatureConfirmation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingFeatureConfirmation],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingFeatureConfirmation);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
