import { Injectable, isDevMode } from '@angular/core';
import { TenantConfig, TenantId } from '../models/tenant.models';
import { REGISTERED_TENANTS, TENANT_STAREHE } from './tenant-registry';

@Injectable({ providedIn: 'root' })
export class TenantResolutionService {
  /**
   * Resolves the active TenantConfig based on hostname and dev query parameter override.
   */
  resolveTenant(locationObj?: { hostname?: string; search?: string }): TenantConfig {
    const loc =
      locationObj ??
      (globalThis as { location?: { hostname: string; search: string } }).location;

    if (!loc) {
      return TENANT_STAREHE;
    }

    let resolvedTenant = TENANT_STAREHE;

    // 1. In dev mode or localhost, check query param ?tenant=
    if (isDevMode() || loc.hostname === 'localhost' || loc.hostname === '127.0.0.1') {
      try {
        const params = new URLSearchParams(loc.search || '');
        const tenantParam = params.get('tenant')?.toLowerCase().trim();
        if (tenantParam) {
          const match = REGISTERED_TENANTS.find(
            (t) =>
              t.slug.toLowerCase() === tenantParam ||
              (t.tenantId as string).toLowerCase() === tenantParam,
          );
          if (match) {
            resolvedTenant = match;
          }
        }
      } catch {
        // Ignore URL parsing errors
      }
    } else {
      // 2. Match by subdomain or domain
      const hostname = (loc.hostname || '').toLowerCase();
      const parts = hostname.split('.');

      // e.g. "mara.starehehouse.com" -> parts[0] === "mara"
      if (parts.length >= 3) {
        const subdomain = parts[0];
        const match = REGISTERED_TENANTS.find(
          (t) => t.slug.toLowerCase() === subdomain,
        );
        if (match) {
          resolvedTenant = match;
        }
      } else {
        // 3. Match by full domain
        const matchDomain = REGISTERED_TENANTS.find((t) => {
          const pubDomain = t.urls.publicSite.replace(/^https?:\/\//, '').split('/')[0];
          return pubDomain === hostname;
        });
        if (matchDomain) {
          resolvedTenant = matchDomain;
        }
      }
    }

    // In dev / localhost mode, route publicSite to localhost:4200 (carrying tenant query param if not default)
    if (isDevMode() || loc.hostname === 'localhost' || loc.hostname === '127.0.0.1') {
      const host = loc.hostname || 'localhost';
      const tenantQuery = resolvedTenant.slug !== 'starehe' ? `?tenant=${resolvedTenant.slug}` : '';
      return {
        ...resolvedTenant,
        urls: {
          ...resolvedTenant.urls,
          publicSite: `http://${host}:4200/${tenantQuery}`,
        },
      };
    }

    return resolvedTenant;
  }

  resolveTenantIdentifier(hostname: string): string | null {
    const normalized = hostname.toLowerCase();
    const parts = normalized.split('.');

    if (parts.length >= 3) {
      return parts[0];
    }

    return null;
  }

  getTenantById(id: TenantId | string): TenantConfig | undefined {
    return REGISTERED_TENANTS.find((t) => t.tenantId === id || t.slug === id);
  }
}
