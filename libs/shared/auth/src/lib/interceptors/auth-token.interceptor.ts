import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { TenantConfigService } from '@org/shared-tenant';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { validateReturnUrl } from '../models/return-url.validator';

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const tenantConfigService = inject(TenantConfigService);
  const router = inject(Router, { optional: true });

  const token = authService.accessToken();
  const tenantId = tenantConfigService.tenantId();

  const headers: Record<string, string> = {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (tenantId) {
    // ROUTING HINT ONLY: The backend gateway uses X-Tenant-Id for upstream routing;
    // backend services independently verify and enforce tenant authorization from the JWT.
    headers['X-Tenant-Id'] = tenantId;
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
    withCredentials: true,
  });

  return next(modifiedReq).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        // Handle 401 Unauthorized - Session Expiration
        if (err.status === 401 && !req.url.includes('/auth/')) {
          authService.logout();
          if (router) {
            const currentUrl = router.url || '/';
            const returnUrl = validateReturnUrl(currentUrl, '/');
            router.navigate(['/login'], {
              queryParams: returnUrl !== '/' ? { returnUrl, error: 'session_expired' } : { error: 'session_expired' },
            });
          }
        }

        // Handle 403 Tenant Mismatch
        if (err.status === 403 && (err.error?.error === 'TENANT_MISMATCH' || String(err.error).includes('TENANT_MISMATCH'))) {
          authService.logout();
          if (router) {
            router.navigate(['/login'], { queryParams: { error: 'tenant_mismatch' } });
          }
        }
      }

      return throwError(() => err);
    })
  );
};
