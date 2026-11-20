import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureStaff } from './hotel-admin-feature-staff';

describe('HotelAdminFeatureStaff', () => {
  let component: HotelAdminFeatureStaff;
  let fixture: ComponentFixture<HotelAdminFeatureStaff>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureStaff],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureStaff);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
