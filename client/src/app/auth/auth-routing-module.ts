// auth-routing-module.ts

/**
 * @fileoverview Defines the AuthRoutingModule, which handles the feature-specific routes for the authentication module.
 */

import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router'; // Import necessary routing classes

/**
 * Defines the feature routes.
 * Components for Login, Registration, Password Reset, etc., will be mapped here.
 * These routes are typically loaded lazily when the AuthModule is accessed.
 */
const routes: Routes = [
  // Example: { path: 'login', component: LoginComponent },
  // Example: { path: 'register', component: RegisterComponent }
];

@NgModule({
  /**
   * Configures the Angular Router for a feature module.
   * `RouterModule.forChild(routes)` registers the routes array without
   * creating a new Router instance, ensuring it works alongside the root router.
   */
  imports: [RouterModule.forChild(routes)],
  /**
   * Exports the configured RouterModule so that the routes are available
   * to the parent AuthModule that imports AuthRoutingModule.
   */
  exports: [RouterModule]
})
/**
 * The AuthRoutingModule class.
 * This class isolates authentication routing concerns from the main application routing.
 */
export class AuthRoutingModule { }