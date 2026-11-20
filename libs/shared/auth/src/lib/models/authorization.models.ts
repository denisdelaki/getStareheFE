import type { Route } from '@angular/router';

export interface AuthorizationContext {
  routeData: Route['data'] | undefined;
  userRoles: readonly string[];
  userPermissions: readonly string[];
}
