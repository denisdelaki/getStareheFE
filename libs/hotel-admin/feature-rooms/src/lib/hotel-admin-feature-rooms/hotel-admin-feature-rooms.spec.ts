import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureRooms } from './hotel-admin-feature-rooms';

describe('HotelAdminFeatureRooms', () => {
  let component: HotelAdminFeatureRooms;
  let fixture: ComponentFixture<HotelAdminFeatureRooms>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureRooms],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureRooms);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
