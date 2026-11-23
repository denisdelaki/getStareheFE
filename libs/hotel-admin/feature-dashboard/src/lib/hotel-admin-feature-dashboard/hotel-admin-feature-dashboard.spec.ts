import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureDashboard } from './hotel-admin-feature-dashboard';
import { AdminDataService } from '@org/hotel-admin-data-access';

describe('HotelAdminFeatureDashboard', () => {
  let component: HotelAdminFeatureDashboard;
  let fixture: ComponentFixture<HotelAdminFeatureDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureDashboard],
      providers: [AdminDataService],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureDashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and load overview KPIs', () => {
    expect(component).toBeTruthy();
    const kpis = component.overview().kpis;
    expect(kpis.length).toBe(4);
    expect(kpis[0].label).toBe('OCCUPANCY');
    expect(kpis[0].value).toBe('84%');
    expect(kpis[1].label).toBe('REVENUE TODAY');
    expect(kpis[1].value).toBe('KES 428k');
    expect(component.overview().todayArrivals.length).toBeGreaterThan(0);
  });
});
