import {
  TenantResolutionService,
  extractTenantIdFromPathname,
  withTenantPrefix,
} from './services/tenant-resolution.service';

describe('shared tenant', () => {
  it('should resolve tenant from subdomain', () => {
    const service = new TenantResolutionService();
    expect(service.resolveTenantIdentifier('demo.getstarehe.com')).toBe('demo');
  });

  it('should extract tenantId and build /t/<tenantId> prefixes', () => {
    expect(extractTenantIdFromPathname('/t/1yriwyrq/services')).toBe('1yriwyrq');
    expect(extractTenantIdFromPathname('/t/23763d39-101b-47b0-8f4e-6827bd189700')).toBe(
      '23763d39-101b-47b0-8f4e-6827bd189700'
    );
    expect(extractTenantIdFromPathname('/services')).toBeNull();

    expect(withTenantPrefix('/services', '/t/1yriwyrq/rooms')).toBe('/t/1yriwyrq/services');
    expect(withTenantPrefix('/', '/t/1yriwyrq/rooms')).toBe('/t/1yriwyrq');
    expect(withTenantPrefix('/services', '/rooms')).toBe('/services');
  });

  it('should resolve dynamic onboarded tenant from /t/<tenantId> with localhost 4200/4201/4202 links', () => {
    const service = new TenantResolutionService();
    const resolved = service.resolveTenant({
      hostname: 'localhost',
      pathname: '/t/23763d39-101b-47b0-8f4e-6827bd189700/services',
      search: '',
    });

    expect(resolved.tenantId).toBe('23763d39-101b-47b0-8f4e-6827bd189700');
    expect(resolved.urls.publicSite).toBe(
      'http://localhost:4200/t/23763d39-101b-47b0-8f4e-6827bd189700'
    );
    expect(resolved.urls.memberPortal).toBe(
      'http://localhost:4201/t/23763d39-101b-47b0-8f4e-6827bd189700'
    );
    expect(resolved.urls.adminDashboard).toBe(
      'http://localhost:4202/t/23763d39-101b-47b0-8f4e-6827bd189700'
    );
  });
});
