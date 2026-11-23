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

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authTokenInterceptor])),
    provideRouter(appRoutes),
    provideAppInitializer(() => {
      const platformAuth = inject(PlatformAuthService);
      if (!platformAuth.isAuthenticated()) {
        platformAuth.login();
      }
    }),
  ],
};
