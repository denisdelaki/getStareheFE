import {
  ApplicationConfig,
  PLATFORM_ID,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  provideClientHydration,
  withEventReplay,
} from '@angular/platform-browser';
import { authTokenInterceptor } from '@org/shared-auth';
import { provideApiClient } from '@org/shared-api-client';
import {
  TenantConfigService,
  TenantResolutionService,
  TenantThemeService,
} from '@org/shared-tenant';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideApiClient({ baseUrl: environment.apiBaseUrl }),
    provideClientHydration(withEventReplay()),
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authTokenInterceptor])),
    provideRouter(appRoutes),
    provideAppInitializer(async () => {
      const platformId = inject(PLATFORM_ID);
      const resolution = inject(TenantResolutionService);
      const config = inject(TenantConfigService);
      const theme = inject(TenantThemeService);
      const tenant = resolution.resolveTenant();
      config.setTenant(tenant);
      theme.applyTenantConfig(tenant);
      if (isPlatformBrowser(platformId)) {
        await config.loadRemoteConfig();
        theme.applyTenantConfig(config.getTenant());
      }
    }),
  ],
};
