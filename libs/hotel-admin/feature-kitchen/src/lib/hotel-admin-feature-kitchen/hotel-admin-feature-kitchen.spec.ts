import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureKitchen } from './hotel-admin-feature-kitchen';
import { AdminDataService } from '@org/hotel-admin-data-access';

describe('HotelAdminFeatureKitchen', () => {
  let component: HotelAdminFeatureKitchen;
  let fixture: ComponentFixture<HotelAdminFeatureKitchen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureKitchen],
      providers: [AdminDataService],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureKitchen);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load 4 kanban columns', () => {
    expect(component).toBeTruthy();
    expect(component.newOrders().length).toBeGreaterThan(0);
    expect(component.preparingOrders().length).toBeGreaterThan(0);
    expect(component.readyOrders().length).toBeGreaterThan(0);
    expect(component.deliveredOrders().length).toBeGreaterThan(0);
  });

  it('advances order status from new to preparing', () => {
    const firstNew = component.newOrders()[0];
    component.advanceOrderStatus(firstNew.id, 'preparing');

    const updated = component.orders().find((o) => o.id === firstNew.id);
    expect(updated?.status).toBe('preparing');
  });

  it('toggles sound on and off', () => {
    expect(component.soundOn()).toBe(true);
    component.toggleSound();
    expect(component.soundOn()).toBe(false);
  });
});
