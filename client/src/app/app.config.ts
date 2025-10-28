import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './services/auth-interceptor'; // Import your new interceptor

/**
 * Defines the root configuration for the Angular application.
 * This function lists all the necessary providers (services, features, interceptors)
 * required to bootstrap the application.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    /**
     * Provides error handling capabilities by setting up global listeners for
     * browser-level errors, often useful for centralized error reporting.
     */
    provideBrowserGlobalErrorListeners(),

    /**
     * Configures the Zone.js change detection mechanism.
     * `eventCoalescing: true` improves performance by reducing the frequency of
     * change detection cycles, consolidating multiple events into one.
     */
    provideZoneChangeDetection({ eventCoalescing: true }),

    /**
     * Registers the application's routing configuration based on the defined `routes` array.
     */
    provideRouter(routes),

    /**
     * Configures the Angular HttpClient module for making HTTP requests.
     * This is the modern, standalone function equivalent to importing HttpClientModule.
     */
    provideHttpClient(
      /**
       * Registers HTTP interceptors to run for every request.
       * The `authInterceptor` is crucial for automatically attaching
       * authentication tokens (like JWTs) to outgoing API requests.
       */
      withInterceptors([authInterceptor])
    )

  ]
};