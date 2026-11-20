import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureInventory } from './hotel-admin-feature-inventory';

describe('HotelAdminFeatureInventory', () => {
  let component: HotelAdminFeatureInventory;
  let fixture: ComponentFixture<HotelAdminFeatureInventory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureInventory],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureInventory);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
