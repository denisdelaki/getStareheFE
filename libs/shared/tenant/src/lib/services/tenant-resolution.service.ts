import { Injectable, isDevMode } from '@angular/core';
import { TenantConfig, TenantId, toTenantId } from '../models/tenant.models';
import { REGISTERED_TENANTS, TENANT_STAREHE } from './tenant-registry';

const TENANT_PATH_RE = /^\/t\/([^/]+)(?:\/|$)/;

/**
 * Extracts tenantId from a URL pathname like `/t/<tenantId>/services` (stripping query/hash).
 */
export function extractTenantIdFromPathname(pathname?: string): string | null {
  const rawPath =
    pathname ??
    (globalThis as { location?: { pathname?: string } }).location?.pathname ??
    '';
  const cleanPath = rawPath.split(/[?#]/)[0] || '';
  const match = cleanPath.match(TENANT_PATH_RE);
  return match?.[1] ? decodeURIComponent(match[1]).trim() || null : null;
}

/**
 * Extracts tenantId from a query string like `?tenantId=<id>` or `?tenant=<id>`.
 */
export function extractTenantIdFromSearch(searchOrUrl?: string): string | null {
  let rawSearch = '';
  if (searchOrUrl !== undefined) {
    const qIdx = searchOrUrl.indexOf('?');
    rawSearch = qIdx >= 0 ? searchOrUrl.slice(qIdx).split('#')[0] : '';
  } else {
    rawSearch =
      (globalThis as { location?: { search?: string } }).location?.search ?? '';
  }
  if (!rawSearch) {
    return null;
  }
  try {
    const params = new URLSearchParams(rawSearch);
    const queryTenant = (params.get('tenantId') || params.get('tenant') || '').trim();
    return queryTenant || null;
  } catch {
    return null;
  }
}

/**
 * Returns `/t/<tenantId>` when the current route is scoped to a tenant path or `?tenantId=` query,
 * otherwise `''`.
 */
export function getTenantRoutePrefix(urlOrPathname?: string): string {
  const tenantId =
    extractTenantIdFromPathname(urlOrPathname) ??
    extractTenantIdFromSearch(urlOrPathname);
  return tenantId ? `/t/${encodeURIComponent(tenantId)}` : '';
}

/**
 * Prefixes an app-relative route (e.g. `/services`, `/`, `/auth/login`) with `/t/<tenantId>`
 * when the app is running under a tenant-scoped URL.
 */
export function withTenantPrefix(routePath: string, pathname?: string): string {
  const prefix = getTenantRoutePrefix(pathname);
  if (!prefix) {
    return routePath;
  }
  const normalized = routePath.startsWith('/') ? routePath : `/${routePath}`;
  if (normalized === prefix || normalized.startsWith(`${prefix}/`)) {
    return normalized;
  }
  return normalized === '/' ? prefix : `${prefix}${normalized}`;
}

@Injectable({ providedIn: 'root' })
export class TenantResolutionService {
  /**
   * Resolves the active TenantConfig based on `/t/<tenantId>` route prefix,
   * dev query params (`?tenantId=` / `?tenant=`), or hostname/subdomain.
   */
  resolveTenant(locationObj?: {
    hostname?: string;
    pathname?: string;
    search?: string;
  }): TenantConfig {
    const loc =
      locationObj ??
      (globalThis as {
        location?: { hostname: string; pathname: string; search: string };
      }).location;

    if (!loc) {
      return TENANT_STAREHE;
    }

    let resolvedTenant = TENANT_STAREHE;
    const isLocalHost =
      isDevMode() || loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';

    // 1. Check explicit `/t/<tenantId>` path prefix first (works across 4200, 4201, 4202)
    const pathTenantId = extractTenantIdFromPathname(loc.pathname);
    let dynamicTenantKey: string | null = pathTenantId;

    // 2. In dev mode or localhost, also allow ?tenantId= / ?tenant= query override
    if (!dynamicTenantKey && isLocalHost) {
      try {
        const params = new URLSearchParams(loc.search || '');
        const queryTenant = (params.get('tenantId') || params.get('tenant') || '').trim();
        if (queryTenant) {
          dynamicTenantKey = queryTenant;
        }
      } catch {
        // Ignore URL parsing errors
      }
    }

    if (dynamicTenantKey) {
      const lowered = dynamicTenantKey.toLowerCase();
      const match = REGISTERED_TENANTS.find(
        (t) =>
          t.slug.toLowerCase() === lowered ||
          (t.tenantId as string).toLowerCase() === lowered,
      );
      if (match) {
        resolvedTenant = match;
      } else {
        // Freshly onboarded DB tenant not in static fixtures: create shell with exact tenantId
        // so TenantConfigService.loadRemoteConfig() fetches its live config via X-Tenant-Id.
        resolvedTenant = {
          ...TENANT_STAREHE,
          tenantId: toTenantId(dynamicTenantKey),
          slug: dynamicTenantKey,
          name: 'Loading property...',
          branding: {
            ...TENANT_STAREHE.branding,
            wordmarkText: 'getstarehe',
          },
        };
      }
    } else if (!isLocalHost) {
      // 3. Match by subdomain or domain in production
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
        // Match by full domain
        const matchDomain = REGISTERED_TENANTS.find((t) => {
          const pubDomain = t.urls.publicSite.replace(/^https?:\/\//, '').split('/')[0];
          return pubDomain === hostname;
        });
        if (matchDomain) {
          resolvedTenant = matchDomain;
        }
      }
    }

    // In dev / localhost mode, build `/t/<tenantId>` URLs across ports 4200, 4201, 4202
    if (isLocalHost) {
      const host = loc.hostname || 'localhost';
      const activeId = dynamicTenantKey || (resolvedTenant.tenantId as string);
      const tenantSuffix = pathTenantId || dynamicTenantKey ? `/t/${encodeURIComponent(activeId)}` : '';
      return {
        ...resolvedTenant,
        urls: {
          ...resolvedTenant.urls,
          publicSite: `http://${host}:4200${tenantSuffix}`,
          memberPortal: `http://${host}:4201${tenantSuffix}`,
          adminDashboard: `http://${host}:4202${tenantSuffix}`,
        },
      };
    }

    return resolvedTenant;
  }

  resolveTenantIdentifier(hostname: string): string | null {
    const pathTenant = extractTenantIdFromPathname();
    if (pathTenant) {
      return pathTenant;
    }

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
