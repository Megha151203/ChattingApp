import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';

import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';

import { provideRouter } from '@angular/router';
import { authInterceptor } from './core/auth-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    // ✅ Router
    provideRouter(routes),

    // ✅ HttpClient + FUNCTION interceptor
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
