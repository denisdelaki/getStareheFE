import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideAppInitializer,
  inject,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { PlatformAuthService, authTokenInterceptor } from '@org/shared-auth';
import { provideApiClient } from '@org/shared-api-client';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideApiClient({ baseUrl: environment.apiBaseUrl }),
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authTokenInterceptor])),
    provideRouter(appRoutes),
    provideAppInitializer(async () => {
      const platformAuth = inject(PlatformAuthService);
      await platformAuth.hydratePlatformSession();
    }),
  ],
};
