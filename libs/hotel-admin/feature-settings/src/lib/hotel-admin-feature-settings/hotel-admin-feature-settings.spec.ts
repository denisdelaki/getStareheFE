import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotelAdminFeatureSettings } from './hotel-admin-feature-settings';
import { AdminDataService } from '@org/hotel-admin-data-access';

describe('HotelAdminFeatureSettings', () => {
  let component: HotelAdminFeatureSettings;
  let fixture: ComponentFixture<HotelAdminFeatureSettings>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotelAdminFeatureSettings],
      providers: [AdminDataService],
    }).compileComponents();

    fixture = TestBed.createComponent(HotelAdminFeatureSettings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and populate brand studio form with active settings', () => {
    expect(component).toBeTruthy();
    expect(component.brandForm.get('propertyName')?.value).toBe('Starehe House');
    expect(component.brandForm.get('primaryColor')?.value).toBe('#1C1C1E');
  });

  it('saves updated brand settings', () => {
    component.brandForm.patchValue({
      propertyName: 'Starehe House Diani',
    });
    component.saveChanges();
    expect(component.savedMessage()).toBeTruthy();
    expect(component.brandConfig().propertyName).toBe('Starehe House Diani');
  });
});
