import { CanActivateFn, ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { TenantConfigService } from '../services/tenant-config.service';
import { TenantResolutionService } from '../services/tenant-resolution.service';
import { TenantThemeService } from '../theming/tenant-theme.service';

export const tenantResolver: ResolveFn<string | null> = (route) => {
  const resolver = inject(TenantResolutionService);
  const config = inject(TenantConfigService);

  const paramId = route.paramMap.get('tenantId');
  if (paramId) {
    return paramId;
  }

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

/**
 * Syncs TenantConfigService and fetches live remote tenant configuration whenever
 * a `/t/:tenantId/...` route is activated with a tenantId different from the current state.
 */
export const tenantRouteSyncGuard: CanActivateFn = async (route) => {
  const paramTenantId = route.paramMap.get('tenantId')?.trim();
  if (!paramTenantId) {
    return true;
  }

  const resolution = inject(TenantResolutionService);
  const config = inject(TenantConfigService);
  const theme = inject(TenantThemeService);

  if ((config.tenantId() as string) !== paramTenantId) {
    const loc = (globalThis as { location?: { hostname?: string; search?: string } }).location;
    const resolved = resolution.resolveTenant({
      hostname: loc?.hostname || 'localhost',
      pathname: `/t/${encodeURIComponent(paramTenantId)}`,
      search: loc?.search || '',
    });
    config.setTenant(resolved);
    theme.applyTenantConfig(resolved);
    await config.loadRemoteConfig(paramTenantId);
    theme.applyTenantConfig(config.getTenant());
  }

  return true;
};
