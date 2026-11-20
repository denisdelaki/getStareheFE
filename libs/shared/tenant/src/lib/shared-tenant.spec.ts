import { TenantResolutionService } from './services/tenant-resolution.service';

describe('shared tenant', () => {
  it('should resolve tenant from subdomain', () => {
    const service = new TenantResolutionService();
    expect(service.resolveTenantIdentifier('demo.getstarehe.com')).toBe('demo');
  });
});
