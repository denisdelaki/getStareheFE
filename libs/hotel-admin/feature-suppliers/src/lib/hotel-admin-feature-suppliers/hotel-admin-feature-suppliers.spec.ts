import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureSuppliers } from './hotel-admin-feature-suppliers';

describe('HotelAdminFeatureSuppliers', () => {
  let component: HotelAdminFeatureSuppliers;
  let fixture: ComponentFixture<HotelAdminFeatureSuppliers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureSuppliers],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureSuppliers);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
