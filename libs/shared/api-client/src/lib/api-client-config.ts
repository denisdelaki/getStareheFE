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

/**
 * Configure OpenAPI global runtime settings.
 * Ensures credentials (cookies) are sent on every request and mutating
 * requests automatically attach the X-XSRF-TOKEN header.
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

  // Dynamic header resolver
  OpenAPI.HEADERS = async (requestOptions: ApiRequestOptions) => {
    const headers: Record<string, string> = {};

    const method = requestOptions.method?.toUpperCase();
    if (method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      const xsrfToken = getXsrfToken();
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
