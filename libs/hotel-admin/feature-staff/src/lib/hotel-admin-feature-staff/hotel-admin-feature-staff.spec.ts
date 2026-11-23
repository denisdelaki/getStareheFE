import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureStaff } from './hotel-admin-feature-staff';
import { AdminDataService } from '@org/hotel-admin-data-access';
import { AuthService } from '@org/shared-auth';

describe('HotelAdminFeatureStaff', () => {
  let component: HotelAdminFeatureStaff;
  let fixture: ComponentFixture<HotelAdminFeatureStaff>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureStaff],
      providers: [AdminDataService, AuthService],
    }).compileComponents();

    const auth = TestBed.inject(AuthService);
    auth.loginAsStaff();

    fixture = TestBed.createComponent(HotelAdminFeatureStaff);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load weekly shifts and roster', () => {
    expect(component).toBeTruthy();
    expect(component.shifts().length).toBeGreaterThanOrEqual(3);
    expect(component.roster().length).toBeGreaterThanOrEqual(3);
    expect(component.canViewPayroll()).toBe(true);
  });
});
