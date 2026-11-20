import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BookingFeatureWizard } from './booking-feature-wizard';

describe('BookingFeatureWizard', () => {
  let component: BookingFeatureWizard;
  let fixture: ComponentFixture<BookingFeatureWizard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingFeatureWizard],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingFeatureWizard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
