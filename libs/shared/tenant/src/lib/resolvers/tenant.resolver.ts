import { CanActivateFn, ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { setActiveTenantId } from '@org/shared-api-client';
import { TenantConfigService } from '../services/tenant-config.service';
import { TenantResolutionService } from '../services/tenant-resolution.service';
import { TenantThemeService } from '../theming/tenant-theme.service';

let lastExplicitTenantKey: string | null = null;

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
 * a `/t/:tenantId/...` or `?tenantId=...` route is activated with a tenant different
 * from the current state, or resets back to host resolution when leaving an explicit tenant route.
 */
export const tenantRouteSyncGuard: CanActivateFn = async (route) => {
  const explicitTenantKey =
    route.paramMap.get('tenantId')?.trim() ||
    route.queryParamMap.get('tenantId')?.trim() ||
    route.queryParamMap.get('tenant')?.trim() ||
    null;

  const resolution = inject(TenantResolutionService);
  const config = inject(TenantConfigService);
  const theme = inject(TenantThemeService);

  if (explicitTenantKey) {
    setActiveTenantId(explicitTenantKey);
    const currentId = String(config.tenantId() || '').toLowerCase();
    const currentSlug = String(config.tenant().slug || '').toLowerCase();
    const normalizedKey = explicitTenantKey.toLowerCase();

    if (
      lastExplicitTenantKey !== normalizedKey ||
      (currentId !== normalizedKey && currentSlug !== normalizedKey)
    ) {
      lastExplicitTenantKey = normalizedKey;
      const loc = (globalThis as { location?: { hostname?: string; search?: string } }).location;
      const resolved = resolution.resolveTenant({
        hostname: loc?.hostname || 'localhost',
        pathname: `/t/${encodeURIComponent(explicitTenantKey)}`,
        search: loc?.search || '',
      });
      config.setTenant(resolved);
      theme.applyTenantConfig(resolved);
      await config.loadRemoteConfig(explicitTenantKey);
      theme.applyTenantConfig(config.getTenant());
    }
    return true;
  }

  if (lastExplicitTenantKey !== null) {
    lastExplicitTenantKey = null;
    setActiveTenantId(null);
    const loc = (globalThis as { location?: { hostname?: string } }).location;
    const resolved = resolution.resolveTenant({
      hostname: loc?.hostname || 'localhost',
      pathname: '/',
      search: '',
    });
    config.setTenant(resolved);
    theme.applyTenantConfig(resolved);
    await config.loadRemoteConfig();
    theme.applyTenantConfig(config.getTenant());
  }

  return true;
};
