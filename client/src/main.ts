import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

/**
 * The main function that bootstraps the Angular application.
 * It uses the modern `bootstrapApplication` function for standalone components.
 * * @param App The root standalone component (usually named App or AppComponent).
 * @param appConfig The configuration object defining global providers (e.g., routing, HTTP client).
 */
bootstrapApplication(App, appConfig)
  // Standard promise error handling in case the bootstrap process fails.
  .catch((err) => console.error(err));
