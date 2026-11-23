import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureInventory } from './hotel-admin-feature-inventory';
import { AdminDataService } from '@org/hotel-admin-data-access';

describe('HotelAdminFeatureInventory', () => {
  let component: HotelAdminFeatureInventory;
  let fixture: ComponentFixture<HotelAdminFeatureInventory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureInventory],
      providers: [AdminDataService],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureInventory);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load inventory', () => {
    expect(component).toBeTruthy();
    expect(component.inventory().length).toBeGreaterThanOrEqual(3);
  });
});
