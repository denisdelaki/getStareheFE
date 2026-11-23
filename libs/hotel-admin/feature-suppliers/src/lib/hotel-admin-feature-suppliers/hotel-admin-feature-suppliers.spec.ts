import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureSuppliers } from './hotel-admin-feature-suppliers';
import { AdminDataService } from '@org/hotel-admin-data-access';

describe('HotelAdminFeatureSuppliers', () => {
  let component: HotelAdminFeatureSuppliers;
  let fixture: ComponentFixture<HotelAdminFeatureSuppliers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureSuppliers],
      providers: [AdminDataService],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureSuppliers);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load suppliers and inventory tables', () => {
    expect(component).toBeTruthy();
    expect(component.suppliers().length).toBeGreaterThanOrEqual(3);
    expect(component.inventory().length).toBeGreaterThanOrEqual(3);
    expect(component.suppliers()[0].name).toBe('Coast Fresh Foods');
  });
});
