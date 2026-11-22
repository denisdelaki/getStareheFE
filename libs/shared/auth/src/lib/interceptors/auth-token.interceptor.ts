import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TenantConfigService } from '@org/shared-tenant';
import { AuthService } from '../services/auth.service';

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const tenantConfigService = inject(TenantConfigService);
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

  if (Object.keys(headers).length === 0) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: headers,
    }),
  );
};
