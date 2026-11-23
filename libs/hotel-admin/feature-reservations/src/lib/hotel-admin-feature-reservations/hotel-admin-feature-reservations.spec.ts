import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureReservations } from './hotel-admin-feature-reservations';
import { AdminDataService } from '@org/hotel-admin-data-access';

describe('HotelAdminFeatureReservations', () => {
  let component: HotelAdminFeatureReservations;
  let fixture: ComponentFixture<HotelAdminFeatureReservations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureReservations],
      providers: [AdminDataService],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureReservations);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load bookings timeline', () => {
    expect(component).toBeTruthy();
    expect(component.bookings().length).toBeGreaterThanOrEqual(4);
    expect(component.timeline().length).toBeGreaterThanOrEqual(4);
  });

  it('selects a booking and allows checking in', () => {
    component.selectBooking('SH-2026-0482');
    expect(component.selectedBooking()?.guestName).toBe('Amelia Reed');

    component.checkIn('SH-2026-0482');
    expect(component.selectedBooking()?.status).toBe('checked_in');
  });
});
