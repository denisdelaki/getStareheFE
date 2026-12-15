import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ApiService, apiRequest } from '@org/shared-api-client';
import { PlatformAuthService } from '@org/shared-auth';
import { PlatformAdminDataService } from './platform-admin-data.service';

jest.mock('@org/shared-api-client', () => {
  const actual = jest.requireActual('@org/shared-api-client');
  return {
    ...actual,
    apiRequest: jest.fn(),
    ApiService: {
      apiV1PlatformTenantsList: jest.fn(),
      apiV1PlatformPlansList: jest.fn(),
      apiV1PlatformTenantsStatusPartialUpdate: jest.fn(),
    },
  };
});

describe('Capability persistence', () => {
  it('updates tenant state only after the backend confirms the change', async () => {
    jest.mocked(ApiService.apiV1PlatformTenantsList).mockResolvedValue({
      items: [{ id: 'tenant-1', name: 'Acacia', features: ['dining'] }],
    } as never);
    jest.mocked(ApiService.apiV1PlatformPlansList).mockResolvedValue([] as never);
    TestBed.configureTestingModule({
      providers: [
        PlatformAdminDataService,
        { provide: PlatformAuthService, useValue: { isAuthenticated: signal(false) } },
      ],
    });
    const service = TestBed.inject(PlatformAdminDataService);
    await service.loadFromApi();
    jest.mocked(apiRequest).mockRejectedValueOnce(new Error('offline'));
    await expect(service.updateTenantFeatures(
      'tenant-1', ['dining', 'experiences'], 'Enable services', ['dining'],
    )).rejects.toThrow('offline');
    expect(service.tenants()[0].features).toEqual(['dining']);

    jest.mocked(apiRequest).mockResolvedValueOnce({ capabilities: ['dining', 'experiences'] });
    await service.updateTenantFeatures(
      'tenant-1', ['dining', 'experiences'], 'Enable services', ['dining'],
    );
    expect(apiRequest).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({
      method: 'PATCH',
      path: { tenantId: 'tenant-1' },
      body: {
        capabilities: ['dining', 'experiences'],
        expectedCapabilities: ['dining'],
        reason: 'Enable services',
      },
    }));
    expect(service.tenants()[0].features).toEqual(['dining', 'experiences']);
  });

  it('does not optimistically change status when the server rejects an action', async () => {
    jest.mocked(ApiService.apiV1PlatformTenantsList).mockResolvedValue({
      items: [{ id: 'tenant-1', name: 'Acacia', status: 'active', features: ['dining'] }],
    } as never);
    jest.mocked(ApiService.apiV1PlatformPlansList).mockResolvedValue([] as never);
    jest.mocked(ApiService.apiV1PlatformTenantsStatusPartialUpdate)
      .mockRejectedValue(new Error('Forbidden'));
    TestBed.configureTestingModule({
      providers: [
        PlatformAdminDataService,
        { provide: PlatformAuthService, useValue: { isAuthenticated: signal(false) } },
      ],
    });
    const service = TestBed.inject(PlatformAdminDataService);
    await service.loadFromApi();
    await expect(service.updateTenantStatus('tenant-1', 'suspended', 'Test reason'))
      .rejects.toThrow('Forbidden');
    expect(service.tenants()[0].status).toBe('active');
  });
});
