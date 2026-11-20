import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureSettings } from './hotel-admin-feature-settings';

describe('HotelAdminFeatureSettings', () => {
  let component: HotelAdminFeatureSettings;
  let fixture: ComponentFixture<HotelAdminFeatureSettings>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureSettings],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureSettings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
