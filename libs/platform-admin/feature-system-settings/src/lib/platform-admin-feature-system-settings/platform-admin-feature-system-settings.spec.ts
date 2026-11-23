import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlatformAdminFeatureSystemSettings } from './platform-admin-feature-system-settings';
import { PlatformAdminDataService } from '@org/platform-admin-data-access';
import { PlatformAuthService } from '@org/shared-auth';

describe('PlatformAdminFeatureSystemSettings', () => {
  let component: PlatformAdminFeatureSystemSettings;
  let fixture: ComponentFixture<PlatformAdminFeatureSystemSettings>;
  let dataService: PlatformAdminDataService;
  let authService: PlatformAuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeatureSystemSettings],
      providers: [
        provideRouter([]),
        PlatformAdminDataService,
        PlatformAuthService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminFeatureSystemSettings);
    component = fixture.componentInstance;
    dataService = TestBed.inject(PlatformAdminDataService);
    authService = TestBed.inject(PlatformAuthService);
    authService.login('superadmin@starehe.com', 'starehe2026!');
    await fixture.whenStable();
  });

  it('should create and render tenant capability rows', () => {
    expect(component).toBeTruthy();
    expect(component.tenants().length).toBeGreaterThan(0);
  });

  it('should prevent enabling bookings on dining-only properties', () => {
    window.alert = jest.fn();
    const diningTenant = component.tenants().find((t) => t.isDiningOnly);
    expect(diningTenant).toBeTruthy();

    if (diningTenant) {
      component.requestToggleFeature(diningTenant, 'Bookings');
      expect(window.alert).toHaveBeenCalledWith(
        'Room Bookings cannot be enabled for dining-only establishments without guest rooms.'
      );
    }
  });

  it('should open audit modal when toggling valid feature', () => {
    const hotelTenant = component.tenants().find((t) => !t.isDiningOnly);
    expect(hotelTenant).toBeTruthy();

    if (hotelTenant) {
      component.requestToggleFeature(hotelTenant, 'AI');
      expect(component.auditModalOpen()).toBe(true);
      expect(component.pendingFeature()).toBe('AI');
    }
  });
});
