import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureReservations } from './hotel-admin-feature-reservations';

describe('HotelAdminFeatureReservations', () => {
  let component: HotelAdminFeatureReservations;
  let fixture: ComponentFixture<HotelAdminFeatureReservations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureReservations],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureReservations);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
