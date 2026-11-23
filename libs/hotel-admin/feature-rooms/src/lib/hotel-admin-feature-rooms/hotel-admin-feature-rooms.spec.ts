import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureRooms } from './hotel-admin-feature-rooms';
import { AdminDataService } from '@org/hotel-admin-data-access';

describe('HotelAdminFeatureRooms', () => {
  let component: HotelAdminFeatureRooms;
  let fixture: ComponentFixture<HotelAdminFeatureRooms>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureRooms],
      providers: [AdminDataService],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureRooms);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load rooms', () => {
    expect(component).toBeTruthy();
    expect(component.rooms().length).toBeGreaterThanOrEqual(5);
  });

  it('filters Ocean wing floor 2 rooms', () => {
    const ocean = component.oceanWingRooms();
    expect(ocean.length).toBeGreaterThanOrEqual(4);
    expect(ocean.some((r) => r.roomNumber === '204')).toBe(true);
  });

  it('updates room status when selected', () => {
    const room = component.rooms()[0];
    component.selectRoom(room);
    expect(component.selectedRoom()).toEqual(room);

    component.updateSelectedRoomStatus('Cleaning');
    expect(component.selectedRoom()?.status).toBe('Cleaning');
  });
});
