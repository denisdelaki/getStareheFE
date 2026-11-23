import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureReports } from './hotel-admin-feature-reports';
import { AdminDataService } from '@org/hotel-admin-data-access';

describe('HotelAdminFeatureReports', () => {
  let component: HotelAdminFeatureReports;
  let fixture: ComponentFixture<HotelAdminFeatureReports>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureReports],
      providers: [AdminDataService],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureReports);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load reports KPIs and charts', () => {
    expect(component).toBeTruthy();
    expect(component.kpis().length).toBe(4);
    expect(component.kpis()[0].label).toBe('ROOM REVENUE');
    expect(component.kpis()[0].value).toBe('KES 6.84M');
    expect(component.weeklyBars().length).toBe(4);
  });
});
