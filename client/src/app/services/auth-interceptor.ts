// auth-interceptor.ts

/**
 * @fileoverview A functional HTTP interceptor for Angular that handles two main tasks:
 * 1. Attaching the JWT (if present) as an Authorization Bearer token to outgoing requests.
 * 2. Catching 401 Unauthorized responses and automatically logging the user out.
 */

import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { AuthService } from './auth.service'; // Service to handle authentication logic (e.g., logout)

/**
 * The functional HTTP interceptor for authentication.
 * @param req The outgoing HttpRequest.
 * @param next The next interceptor in the chain or the backend handler.
 * @returns An Observable of the HTTP response event.
 */
export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {

  // 1. Inject required services using the functional 'inject' API.
  const authService: AuthService = inject(AuthService);
  const router: Router = inject(Router);

  // 2. Retrieve the JWT from local storage.
  const token: string | null = localStorage.getItem('token');

  let clonedReq: HttpRequest<unknown> = req;

  // 3. Attach the token to the request header if it exists.
  if (token) {
    clonedReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`),
    });
  }

  // 4. Pass the cloned or original request to the next handler and handle errors.
  return next(clonedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Check if the error is a 401 Unauthorized (common for expired or invalid tokens).
      if (error.status === 401) {
        console.error('Authentication Error (401 Unauthorized): Session expired or invalid token. Redirecting to login.', error);

        // Perform the logout action (clear local storage, reset state).
        authService.logout();

        // Navigate the user to the login page.
        router.navigate(['/login']);
      }

      // Re-throw the original error.
      // This ensures that any component subscribing to the request can still handle
      // the error, even after the interceptor performs its global actions.
      return throwError(() => error);
    })
  );
};