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
import { provideApiClient } from '@org/shared-api-client';
import { environment } from '../environments/environment';
import {
  TenantConfigService,
  TenantResolutionService,
  TenantThemeService,
} from '@org/shared-tenant';

export const appConfig: ApplicationConfig = {
  providers: [
    provideApiClient({ baseUrl: environment.apiBaseUrl }),
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authTokenInterceptor])),
    provideRouter(appRoutes),
    provideAppInitializer(async () => {
      const resolution = inject(TenantResolutionService);
      const config = inject(TenantConfigService);
      const theme = inject(TenantThemeService);
      const auth = inject(AuthService);
      const tenant = resolution.resolveTenant();
      config.setTenant(tenant);
      theme.applyTenantConfig(tenant);
      await config.loadRemoteConfig();
      theme.applyTenantConfig(config.getTenant());
      await auth.hydrateMemberSession();
    }),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
