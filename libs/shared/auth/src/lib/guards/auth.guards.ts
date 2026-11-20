import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/auth/login']);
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
