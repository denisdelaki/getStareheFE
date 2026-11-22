import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TenantConfigService } from '@org/shared-tenant';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/auth/login']);
};

export const tenantMatchGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const tenantConfigService = inject(TenantConfigService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/auth/login']);
  }

  const user = authService.currentUser();
  const currentTenantId = tenantConfigService.tenantId();

  // If user belongs to a specific tenant, ensure token tenant matches current resolved tenant
  if (user?.tenantId && user.tenantId !== currentTenantId) {
    console.warn(
      `Tenant mismatch: user tenant "${user.tenantId}" does not match active tenant "${currentTenantId}". Terminating session.`,
    );
    authService.logout();
    return router.createUrlTree(['/auth/login'], {
      queryParams: { error: 'tenant_mismatch' },
    });
  }

  return true;
};

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const roles = (route.data?.['roles'] as string[] | undefined) ?? [];

  if (roles.length === 0 || roles.some((role) => authService.hasRole(role))) {
    return true;
  }

  return router.createUrlTree(['/']);
};

export const permissionGuard: CanActivateFn = (route) => {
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

  return router.createUrlTree(['/']);
};
