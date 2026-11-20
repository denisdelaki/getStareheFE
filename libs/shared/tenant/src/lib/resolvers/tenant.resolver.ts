import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { TenantConfigService } from '../services/tenant-config.service';
import { TenantResolutionService } from '../services/tenant-resolution.service';

export const tenantResolver: ResolveFn<string | null> = () => {
  const resolver = inject(TenantResolutionService);
  const config = inject(TenantConfigService);
  const location = (globalThis as { location?: { hostname: string } }).location;

  if (!location) {
    return null;
  }

  const identifier = resolver.resolveTenantIdentifier(location.hostname);
  if (!identifier || config.tenantContext() !== null) {
    return identifier;
  }

  // Backend must still authorize tenant access independently from this value.
  return identifier;
};
