import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlatformAdminFeatureOnboarding } from './platform-admin-feature-onboarding';
import { PlatformAdminDataService } from '@org/platform-admin-data-access';
import { PlatformAuthService } from '@org/shared-auth';

describe('PlatformAdminFeatureOnboarding', () => {
  let component: PlatformAdminFeatureOnboarding;
  let fixture: ComponentFixture<PlatformAdminFeatureOnboarding>;
  let dataService: PlatformAdminDataService;
  let authService: PlatformAuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeatureOnboarding],
      providers: [
        provideRouter([]),
        PlatformAdminDataService,
        PlatformAuthService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatformAdminFeatureOnboarding);
    component = fixture.componentInstance;
    dataService = TestBed.inject(PlatformAdminDataService);
    authService = TestBed.inject(PlatformAuthService);
    authService.login('superadmin@starehe.com', 'starehe2026!');
    await fixture.whenStable();
  });

  it('should create and initialize on Step 1 with Figma defaults', () => {
    expect(component).toBeTruthy();
    expect(component.currentStep()).toBe(1);
    expect(component.hotelName()).toBe('Acacia House');
    expect(component.country()).toBe('Kenya');
    expect(component.numberOfRooms()).toBe(12);
    expect(component.isDiningOnly()).toBe(false);
  });

  it('should automatically set rooms to 0 and enable dining-only when a restaurant type is selected', () => {
    component.onPropertyTypeChange('Restaurant & Bar');
    expect(component.isDiningOnly()).toBe(true);
    expect(component.numberOfRooms()).toBe(0);
    expect(component.isDiningEstablishment()).toBe(true);
    expect(component.featureBookings()).toBe(false);
    expect(component.featureDining()).toBe(true);
  });

  it('should advance to step 2, 3, and 4', () => {
    component.goToStep(2);
    expect(component.currentStep()).toBe(2);

    component.goToStep(3);
    expect(component.currentStep()).toBe(3);

    component.goToStep(4);
    expect(component.currentStep()).toBe(4);
  });

  it('should save onboarding draft successfully', () => {
    const saveSpy = jest.spyOn(dataService, 'saveDraft');
    window.alert = jest.fn();
    component.saveDraft();
    expect(saveSpy).toHaveBeenCalled();
  });

  it('should execute provisioning saga and launch tenant', async () => {
    component.hotelName.set('Tsavo Safari Kitchen');
    component.onPropertyTypeChange('Restaurant & Bar');
    component.subdomain.set('tsavokitchen');
    component.goToStep(4);

    // Mock timer in saga by running it
    const promise = component.runProvisioningSaga();
    await promise;

    expect(component.isProvisioned()).toBe(true);
    expect(component.provisionedTenantId()).toBeTruthy();
  });
});
