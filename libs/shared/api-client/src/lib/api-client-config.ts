import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { OpenAPI } from '../../generated';
import type { ApiRequestOptions } from '../../generated/core/ApiRequestOptions';

export interface ApiClientConfigOptions {
  baseUrl?: string;
}

/**
 * Extract XSRF-TOKEN cookie value from document.cookie for Double-Submit CSRF protection.
 */
export function getXsrfToken(): string | null {
  if (typeof document === 'undefined') {
    return null;
  }
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

let runtimeActiveTenantId: string | null = null;

/**
 * Sets the active runtime tenantId (e.g. from TenantConfigService after resolving
 * remote config) so subsequent API calls always include `?tenantId=<id>`.
 */
export function setActiveTenantId(tenantId: string | null): void {
  const cleaned = (tenantId || '').trim();
  runtimeActiveTenantId = cleaned || null;
}

/**
 * Extract tenantId from the active URL path (`/t/<tenantId>/...`), query params
 * (`?tenantId=` / `?tenant=`), or the runtime active tenant fallback.
 */
export function getActiveTenantIdFromUrl(): string | null {
  if (typeof window !== 'undefined' && window.location) {
    const pathMatch = window.location.pathname.match(/^\/t\/([^/]+)(?:\/|$)/);
    if (pathMatch?.[1]) {
      return decodeURIComponent(pathMatch[1]).trim() || null;
    }
    try {
      const params = new URLSearchParams(window.location.search || '');
      const queryTenant = (params.get('tenantId') || params.get('tenant') || '').trim();
      if (queryTenant) {
        return queryTenant;
      }
    } catch {
      // Ignore malformed query string
    }
  }
  return runtimeActiveTenantId;
}

function isTenantScopedApiUrl(url: string): boolean {
  if (!url) return false;
  if (
    url.includes('/platform/') ||
    url.startsWith('/healthz') ||
    url.startsWith('/readyz') ||
    url.startsWith('/webhooks/')
  ) {
    return false;
  }
  return true;
}

/**
 * Configure OpenAPI global runtime settings.
 * Ensures credentials (cookies) are sent on every request, mutating requests
 * automatically attach X-XSRF-TOKEN, and tenant-scoped requests include
 * `tenantId` in both query params (`?tenantId=<id>`) and `X-Tenant-Id` header.
 */
export function initApiClient(options?: ApiClientConfigOptions): void {
  if (options?.baseUrl !== undefined) {
    OpenAPI.BASE = options.baseUrl;
  } else {
    // Default to relative / for same-origin proxy
    OpenAPI.BASE = '';
  }

  OpenAPI.WITH_CREDENTIALS = true;
  OpenAPI.CREDENTIALS = 'include';

  // Attach tenantId as a query param on all tenant-scoped API calls
  OpenAPI.QUERY = (requestOptions: ApiRequestOptions) => {
    const url = requestOptions.url || '';
    if (!isTenantScopedApiUrl(url)) {
      return undefined;
    }
    const activeTenantId = getActiveTenantIdFromUrl();
    return activeTenantId ? { tenantId: activeTenantId } : undefined;
  };

  // Dynamic header resolver
  OpenAPI.HEADERS = async (requestOptions: ApiRequestOptions) => {
    const headers: Record<string, string> = {};

    const url = requestOptions.url || '';
    if (isTenantScopedApiUrl(url)) {
      const activeTenantId = getActiveTenantIdFromUrl();
      if (activeTenantId) {
        headers['X-Tenant-Id'] = activeTenantId;
      }
    }

    const method = requestOptions.method?.toUpperCase();
    if (method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      let xsrfToken = getXsrfToken();
      if (!xsrfToken && typeof window !== 'undefined' && typeof fetch === 'function') {
        try {
          const activeTenantId = getActiveTenantIdFromUrl();
          const qs = activeTenantId ? `?tenantId=${encodeURIComponent(activeTenantId)}` : '';
          await fetch(`${OpenAPI.BASE || ''}/api/v1/public/tenant/config${qs}`, {
            method: 'GET',
            credentials: 'include',
            headers: activeTenantId ? { 'X-Tenant-Id': activeTenantId } : undefined,
          });
          xsrfToken = getXsrfToken();
        } catch {
          // Ignore bootstrap errors; backend will return standard error response
        }
      }
      if (xsrfToken) {
        headers['X-XSRF-TOKEN'] = xsrfToken;
      }
    }

    return headers;
  };
}

/**
 * Angular environment provider to initialize OpenAPI during application bootstrap.
 */
export function provideApiClient(options?: ApiClientConfigOptions): EnvironmentProviders {
  initApiClient(options);
  return makeEnvironmentProviders([]);
}
