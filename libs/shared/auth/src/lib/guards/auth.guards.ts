import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import {
  CapabilityService,
  TenantConfigService,
  withTenantPrefix,
} from '@org/shared-tenant';
import { AuthService } from '../services/auth.service';
import { SessionResetService } from '../services/session-reset.service';
import { validateReturnUrl } from '../models/return-url.validator';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  const rawUrl = state?.url || '/';
  const fallback = withTenantPrefix('/', rawUrl);
  const returnUrl = validateReturnUrl(rawUrl, fallback);
  const loginRoute = withTenantPrefix('/login', rawUrl);

  return router.createUrlTree([loginRoute], {
    queryParams: returnUrl && returnUrl !== fallback ? { returnUrl } : undefined,
  });
};

export const guestGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return true;
  }

  const rawReturnUrl = route.queryParams?.['returnUrl'];
  const fallback = withTenantPrefix('/', state?.url);
  const safeReturn = validateReturnUrl(rawReturnUrl, fallback);
  return router.createUrlTree([safeReturn]);
};

export const tenantMatchGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const tenantConfigService = inject(TenantConfigService);
  const sessionReset = inject(SessionResetService, { optional: true });
  const router = inject(Router);
  const loginRoute = withTenantPrefix('/login', state?.url);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree([loginRoute]);
  }

  const user = authService.currentUser();
  const currentTenantId = tenantConfigService.tenantId();

  // If user belongs to a specific tenant, ensure token tenant matches current resolved tenant
  if (user?.tenantId && user.tenantId !== currentTenantId) {
    console.warn(
      `Tenant mismatch: user tenant "${user.tenantId}" does not match active tenant "${currentTenantId}". Terminating session.`
    );
    sessionReset?.resetAll('tenant_mismatch', user.tenantId, user.id);
    authService.logout();
    return router.createUrlTree([loginRoute], {
      queryParams: { error: 'tenant_mismatch' },
    });
  }

  return true;
};

export const accountsEnabledGuard: CanActivateFn = () => {
  const tenantConfigService = inject(TenantConfigService);
  const capabilityService = inject(CapabilityService);
  const tenant = tenantConfigService.currentTenant();

  // If member accounts / loyalty are disabled for this tenant, redirect to public site
  const loyaltyOn = tenant?.features?.loyalty !== false;
  const crmOn = capabilityService.has('crm');

  if (!loyaltyOn && !crmOn) {
    if (typeof window !== 'undefined' && tenant?.urls?.publicSite) {
      window.location.href = tenant.urls.publicSite;
      return false;
    }
  }

  return true;
};

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const roles = (route.data?.['roles'] as string[] | undefined) ?? [];

  if (roles.length === 0 || roles.some((role) => authService.hasRole(role))) {
    return true;
  }

  return router.createUrlTree([withTenantPrefix('/', state?.url)]);
};

export const passwordChangeCompletedGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() && authService.currentUser()?.mustChangePassword) {
    const rawUrl = state?.url || '/';
    const changePasswordRoute = withTenantPrefix('/auth/change-password', rawUrl);
    return router.createUrlTree([changePasswordRoute], {
      queryParams: rawUrl && rawUrl !== '/' ? { returnUrl: rawUrl } : undefined,
    });
  }

  return true;
};

export const permissionGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const permissions =
    (route.data?.['permissions'] as string[] | undefined) ?? [];

  if (
    permissions.length === 0 ||
    permissions.every((permission) => authService.hasPermission(permission))
  ) {
    return true;
  }

  return router.createUrlTree([withTenantPrefix('/', state?.url)]);
};
