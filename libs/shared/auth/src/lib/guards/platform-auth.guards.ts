import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PlatformAuthService } from '../services/platform-auth.service';
import type { PlatformPermission, PlatformRole } from '../models/platform-auth.models';

export const platformAuthGuard: CanActivateFn = () => {
  const authService = inject(PlatformAuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() && authService.currentUser()?.audience === 'platform') {
    return true;
  }

  return router.createUrlTree(['/auth/login']);
};

export const platformRoleGuard: CanActivateFn = (route) => {
  const authService = inject(PlatformAuthService);
  const router = inject(Router);
  const roles = (route.data?.['roles'] as PlatformRole[] | undefined) ?? [];

  if (roles.length === 0 || roles.some((role) => authService.hasRole(role))) {
    return true;
  }

  // Not authorized for specific platform role
  return router.createUrlTree(['/']);
};

export const platformPermissionGuard: CanActivateFn = (route) => {
  const authService = inject(PlatformAuthService);
  const router = inject(Router);
  const permissions = (route.data?.['permissions'] as PlatformPermission[] | undefined) ?? [];

  if (
    permissions.length === 0 ||
    permissions.every((permission) => authService.hasPermission(permission))
  ) {
    return true;
  }

  return router.createUrlTree(['/']);
};
