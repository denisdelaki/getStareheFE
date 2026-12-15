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

  it('should execute provisioning saga and launch tenant with localhost /t/<tenantId> links', async () => {
    const generatedId = '9a8b7c6d-1234-4567-89ab-cdef01234567';
    jest.spyOn(dataService, 'provisionTenant').mockResolvedValue({
      id: generatedId,
      tenantId: generatedId,
      slug: 'tsavokitchen',
      name: 'Tsavo Safari Kitchen',
      subdomain: `localhost:4200/t/${generatedId}`,
      url: `http://localhost:4200/t/${generatedId}`,
      publicUrl: `http://localhost:4200/t/${generatedId}`,
      memberUrl: `http://localhost:4201/t/${generatedId}`,
      adminUrl: `http://localhost:4202/t/${generatedId}`,
      links: {
        public: `http://localhost:4200/t/${generatedId}`,
        member: `http://localhost:4201/t/${generatedId}`,
        admin: `http://localhost:4202/t/${generatedId}`,
      },
      country: 'Kenya',
      propertyType: 'Restaurant & Bar',
      isDiningOnly: true,
      roomsCount: 0,
      plan: 'Growth',
      planPriceDisplay: 'KES 38,000/mo',
      usageDisplay: 'Dining only',
      featuresDisplay: 'dining',
      features: ['dining'],
      status: 'active',
      bookingsCount: 0,
      diningOrdersCount: 0,
      ownerEmail: 'hello@acaciahouse.com',
      createdAt: new Date().toISOString(),
    });

    component.hotelName.set('Tsavo Safari Kitchen');
    component.onPropertyTypeChange('Restaurant & Bar');
    component.subdomain.set('tsavokitchen');
    component.goToStep(4);

    await component.runProvisioningSaga();

    expect(component.isProvisioned()).toBe(true);
    expect(component.provisionedTenantId()).toBe(generatedId);
    expect(component.provisionedPublicUrl()).toBe(`http://localhost:4200/t/${generatedId}`);
    expect(component.provisionedMemberUrl()).toBe(`http://localhost:4201/t/${generatedId}`);
    expect(component.provisionedAdminUrl()).toBe(
      `http://localhost:4202/t/${generatedId}/services`
    );
  });
});
