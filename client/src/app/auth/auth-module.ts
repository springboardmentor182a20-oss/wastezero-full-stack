// auth-module.ts

/**
 * @fileoverview Defines the AuthModule, the feature module for handling authentication-related components (e.g., login, registration).
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common'; // Provides standard Angular directives (like ngIf, ngFor)

import { AuthRoutingModule } from './auth-routing-module'; // Imports the module for authentication-specific routes


@NgModule({
  /**
   * Components, directives, and pipes that belong to this module.
   * Authentication-related components (LoginComponent, RegisterComponent, etc.) would be declared here.
   */
  declarations: [
    // Add components here: e.g., LoginComponent, RegisterComponent
  ],
  /**
   * Modules whose exported components, directives, or pipes should be available to the components in this NgModule.
   */
  imports: [
    CommonModule,     // Required for all feature modules that use common Angular directives
    AuthRoutingModule // Brings in the authentication-specific routing configuration
  ]
})
/**
 * The AuthModule class.
 * This class is the entry point for the authentication feature set.
 */
export class AuthModule {}