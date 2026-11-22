import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  isDevMode,
  provideAppInitializer,
  inject,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { provideServiceWorker } from '@angular/service-worker';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { AuthService, authTokenInterceptor } from '@org/shared-auth';
import {
  TenantConfigService,
  TenantResolutionService,
  TenantThemeService,
} from '@org/shared-tenant';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authTokenInterceptor])),
    provideRouter(appRoutes),
    provideAppInitializer(() => {
      const resolution = inject(TenantResolutionService);
      const config = inject(TenantConfigService);
      const theme = inject(TenantThemeService);
      const auth = inject(AuthService);
      const tenant = resolution.resolveTenant();
      config.setTenant(tenant);
      theme.applyTenantConfig(tenant);
      if (!auth.isAuthenticated()) {
        auth.login();
      }
    }),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
