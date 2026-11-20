import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureReports } from './hotel-admin-feature-reports';

describe('HotelAdminFeatureReports', () => {
  let component: HotelAdminFeatureReports;
  let fixture: ComponentFixture<HotelAdminFeatureReports>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureReports],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureReports);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
