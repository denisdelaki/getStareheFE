import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureDashboard } from './hotel-admin-feature-dashboard';

describe('HotelAdminFeatureDashboard', () => {
  let component: HotelAdminFeatureDashboard;
  let fixture: ComponentFixture<HotelAdminFeatureDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureDashboard],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureDashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
