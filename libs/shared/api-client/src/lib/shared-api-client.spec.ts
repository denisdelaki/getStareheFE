import * as apiClient from './index';

describe('shared api client', () => {
  afterEach(() => {
    apiClient.setActiveTenantId(null);
  });

  it('should expose generated client namespace', () => {
    expect(apiClient).toBeDefined();
  });

  it('should append tenantId query param and X-Tenant-Id header on tenant-scoped API calls', async () => {
    apiClient.initApiClient({ baseUrl: '' });
    apiClient.setActiveTenantId('23763d39-101b-47b0-8f4e-6827bd189700');

    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers({ 'Content-Type': 'application/json' }),
      json: async () => ({ items: [] }),
    });
    const originalFetch = globalThis.fetch;
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    try {
      await apiClient.ApiService.apiV1PublicRoomsList();
      expect(mockFetch).toHaveBeenCalledTimes(1);
      const [calledUrl, calledInit] = mockFetch.mock.calls[0];
      expect(calledUrl).toBe(
        '/api/v1/public/rooms?tenantId=23763d39-101b-47b0-8f4e-6827bd189700'
      );
      expect((calledInit.headers as Headers).get('X-Tenant-Id')).toBe(
        '23763d39-101b-47b0-8f4e-6827bd189700'
      );

      // Platform endpoints must NOT include tenantId query param or header
      mockFetch.mockClear();
      await apiClient.ApiService.apiV1PlatformTenantsList();
      const [platformUrl, platformInit] = mockFetch.mock.calls[0];
      expect(platformUrl).toBe('/api/v1/platform/tenants');
      expect((platformInit.headers as Headers).get('X-Tenant-Id')).toBeNull();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
