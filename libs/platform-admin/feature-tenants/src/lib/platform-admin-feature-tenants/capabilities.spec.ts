import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlatformAdminDataService, TENANT_CAPABILITIES } from '@org/platform-admin-data-access';
import { PlatformAuthService } from '@org/shared-auth';
import type { PlatformTenantRecord } from '@org/shared-types';
import { PlatformAdminFeatureTenants } from './platform-admin-feature-tenants';

describe('Tenant capability management', () => {
  const tenant = { id: 'tenant-1', name: 'Acacia House', features: ['lodging', 'dining'] } as PlatformTenantRecord;
  let updateTenantFeatures: jest.Mock;
  let component: PlatformAdminFeatureTenants;

  beforeEach(async () => {
    updateTenantFeatures = jest.fn().mockResolvedValue(undefined);
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeatureTenants],
      providers: [
        provideRouter([]),
        { provide: PlatformAdminDataService, useValue: {
          overview: signal({}), filteredTenants: signal([]), supportConversations: signal([]),
          plans: signal([]), updateTenantFeatures,
        } },
        { provide: PlatformAuthService, useValue: {} },
      ],
    }).compileComponents();
    component = TestBed.createComponent(PlatformAdminFeatureTenants).componentInstance;
  });

  it('exposes all canonical capabilities and saves additions and removals', async () => {
    expect(TENANT_CAPABILITIES.map((cap) => cap.id)).toEqual([
      'lodging', 'dining', 'experiences', 'loyalty', 'crm', 'aiConcierge', 'favorites',
      'tableReservations', 'qrTableOrdering', 'posQuickBilling', 'happyHourOffers',
      'splitBill', 'printerRouting',
    ]);
    component.openFeaturesModal(tenant);
    component.toggleFeatureItem('experiences');
    component.toggleFeatureItem('lodging');
    component.featureReason.set('Update features');
    await component.saveFeaturesChange();
    expect(updateTenantFeatures).toHaveBeenCalledWith(
      'tenant-1', ['dining', 'experiences'], 'Update features', ['lodging', 'dining'],
    );
    expect(component.featuresModalOpen()).toBe(false);
  });

  it('retains the selection and shows an error when saving fails', async () => {
    updateTenantFeatures.mockRejectedValue(new Error('offline'));
    component.openFeaturesModal(tenant);
    component.toggleFeatureItem('experiences');
    component.featureReason.set('Enable experiences');
    await component.saveFeaturesChange();
    expect(component.featuresModalOpen()).toBe(true);
    expect(component.selectedFeatures()).toContain('experiences');
    expect(component.featureError()).toBeTruthy();
  });
});
