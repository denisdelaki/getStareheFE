import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PlatformAdminDataService } from '@org/platform-admin-data-access';
import type { PlatformTenantRecord } from '@org/shared-types';
import { PlatformAdminFeatureSystemSettings } from './platform-admin-feature-system-settings';

describe('Capability matrix', () => {
  it('uses canonical IDs and reports failed saves', async () => {
    const tenant = { id: 'tenant-1', name: 'Acacia', features: ['dining'] } as PlatformTenantRecord;
    const updateTenantFeatures = jest.fn().mockRejectedValue(new Error('offline'));
    await TestBed.configureTestingModule({
      imports: [PlatformAdminFeatureSystemSettings],
      providers: [{
        provide: PlatformAdminDataService,
        useValue: { tenants: signal([tenant]), updateTenantFeatures },
      }],
    }).compileComponents();
    const component = TestBed.createComponent(PlatformAdminFeatureSystemSettings).componentInstance;
    component.requestToggleFeature(tenant, 'experiences');
    await component.handleAuditSubmit({ confirmed: true, reason: 'Enable experiences' });
    expect(updateTenantFeatures).toHaveBeenCalledWith(
      'tenant-1', ['dining', 'experiences'], 'Enable experiences', ['dining'],
    );
    expect(component.auditModalOpen()).toBe(true);
    expect(component.featureError()).toBeTruthy();
  });
});
