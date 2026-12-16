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
import { STABLE_CLOCK } from '@org/booking-util';
import { provideApiClient } from '@org/shared-api-client';
import {
  TenantConfigService,
  TenantResolutionService,
  TenantThemeService,
} from '@org/shared-tenant';
import { environment } from '../environments/environment';

function todayInNairobi(): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Nairobi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;
    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
  } catch {
    // Fallback to UTC ISO date
  }
  return new Date().toISOString().slice(0, 10);
}

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: STABLE_CLOCK, useFactory: todayInNairobi },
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
