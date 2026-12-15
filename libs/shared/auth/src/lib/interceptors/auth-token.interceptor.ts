import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  TenantConfigService,
  extractTenantIdFromPathname,
  withTenantPrefix,
} from '@org/shared-tenant';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { validateReturnUrl } from '../models/return-url.validator';
import { reportPermissionDenied } from '@org/shared-api-client';

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const tenantConfigService = inject(TenantConfigService);
  const router = inject(Router, { optional: true });

  const token = authService.accessToken();
  const pathTenantId = extractTenantIdFromPathname(router?.url);
  const tenantId = pathTenantId || tenantConfigService.tenantId();

  const headers: Record<string, string> = {};
  const setParams: Record<string, string> = {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const isTenantScoped = !req.url.includes('/platform/');
  if (tenantId && isTenantScoped) {
    // ROUTING HINT ONLY: The backend resolves tenant context on shared localhost dev hosts
    // and independently verifies tenant authorization from the session/cookie.
    headers['X-Tenant-Id'] = tenantId;
    if (!req.params.has('tenantId')) {
      setParams['tenantId'] = tenantId;
    }
  }

  // Attach XSRF-TOKEN on mutating requests
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase())) {
    if (typeof document !== 'undefined') {
      const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
      if (match) {
        headers['X-XSRF-TOKEN'] = decodeURIComponent(match[1]);
      }
    }
  }

  const modifiedReq = req.clone({
    setHeaders: headers,
    ...(Object.keys(setParams).length > 0 ? { setParams } : {}),
    withCredentials: true,
  });

  return next(modifiedReq).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        if (!['GET', 'HEAD'].includes(req.method.toUpperCase())) {
          reportPermissionDenied(err.status, err.error);
        }
        const currentUrl = router?.url || '/';
        const loginRoute = withTenantPrefix('/login', currentUrl);

        // Handle 401 Unauthorized - Session Expiration
        if (err.status === 401 && !req.url.includes('/auth/')) {
          authService.logout();
          if (router) {
            const fallback = withTenantPrefix('/', currentUrl);
            const returnUrl = validateReturnUrl(currentUrl, fallback);
            router.navigate([loginRoute], {
              queryParams:
                returnUrl !== fallback
                  ? { returnUrl, error: 'session_expired' }
                  : { error: 'session_expired' },
            });
          }
        }

        // Handle 403 Tenant Mismatch
        if (err.status === 403 && (err.error?.error === 'TENANT_MISMATCH' || String(err.error).includes('TENANT_MISMATCH'))) {
          authService.logout();
          if (router) {
            router.navigate([loginRoute], { queryParams: { error: 'tenant_mismatch' } });
          }
        }
      }

      return throwError(() => err);
    })
  );
};
