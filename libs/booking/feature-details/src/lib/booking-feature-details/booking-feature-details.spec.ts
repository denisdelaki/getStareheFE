import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BookingFeatureDetails } from './booking-feature-details';

describe('BookingFeatureDetails', () => {
  let component: BookingFeatureDetails;
  let fixture: ComponentFixture<BookingFeatureDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingFeatureDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingFeatureDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
