import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
// Router is imported for programmatic navigation
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthService } from '../../services/auth.service';

/**
 * Custom validator: accepts either a valid email OR a username.
 * - Email: Standard regex for email format.
 * - Username: Allows letters, digits, underscores, length 3-30.
 */
export function emailOrUsernameValidator(
  control: AbstractControl
): ValidationErrors | null {
  const raw = control.value;
  const value = typeof raw === 'string' ? raw.trim() : '';

  if (!value) {
    // Let the 'required' validator handle empty fields
    return null;
  }

  // Regex for a standard email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // Regex for a username (e.g., alphanumeric + underscore, 3-30 chars)
  const usernameRegex = /^[A-Za-z0-9_]{3,30}$/;

  // If it's a valid email OR a valid username, the control is valid
  if (emailRegex.test(value) || usernameRegex.test(value)) {
    return null;
  }

  // If it matches neither, return an error object
  return { emailOrUsername: true };
}

@Component({
  selector: 'app-login',
  standalone: true,
  // CommonModule for *ngIf, *ngFor, etc.
  // ReactiveFormsModule for formGroup, formControlName, etc.
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit, OnDestroy {
  // --- Dependency Injection ---
  // Using the modern `inject()` function for DI
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  // --- Form Definition ---
  loginForm = this.fb.group({
    // Custom validator `emailOrUsernameValidator` is used alongside `required`
    email: ['', [Validators.required, emailOrUsernameValidator]],
    password: ['', Validators.required],
    remember: [false], // Checkbox for "remember me"
    token: [''], // Hidden field for the reCAPTCHA token
  });

  // --- Component State ---
  loading = false;
  errorMessage: string | null = null;

  // --- Subscriptions & Handlers ---
  private sub: Subscription | null = null;
  // Holds a reference to the event handler for proper cleanup in ngOnDestroy
  private _recaptchaHandler: ((e: any) => void) | null = null;

  ngOnInit(): void {
    // --- Populate "Remember Me" ---
    const savedEmail = localStorage.getItem('savedEmail');
    if (savedEmail) {
      this.loginForm.patchValue({ email: savedEmail, remember: true });
    }

    // --- reCAPTCHA Handling ---
    // This bridges the global reCAPTCHA callback (from the HTML)
    // to an Angular-friendly CustomEvent.
    (window as any).onCaptchaResolved = (token: string) => {
      // Dispatch a custom event with the token
      const event = new CustomEvent<string>('recaptchaResolved', {
        detail: token,
      });
      window.dispatchEvent(event);
    };

    // This is the component's listener for the custom event defined above.
    const handler = (e: CustomEvent<string>) => {
      const token = e.detail;
      if (token) {
        // Set the token value in our reactive form
        this.loginForm.patchValue({ token });
      }
    };

    // Attach the event listener and save the reference for cleanup
    window.addEventListener('recaptchaResolved', handler as EventListener);
    this._recaptchaHandler = handler as (e: any) => void;
  }

  ngOnDestroy(): void {
    // --- Cleanup ---
    // 1. Remove the event listener to prevent memory leaks
    if (this._recaptchaHandler) {
      window.removeEventListener(
        'recaptchaResolved',
        this._recaptchaHandler as EventListener
      );
    }

    // 2. Clean up the global callback function
    if ((window as any).onCaptchaResolved) {
      (window as any).onCaptchaResolved = null;
    }

    // 3. Unsubscribe from any active auth service subscriptions
    this.sub?.unsubscribe();
  }

  /**
   * Handles the login form submission.
   */
  onSubmit(): void {
    this.errorMessage = null;

    // --- Form Validation ---
    if (!this.loginForm.valid) {
      this.errorMessage = 'Please fill in all required fields.';
      // Mark all fields as 'touched' to display validation errors
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password, remember, token } = this.loginForm.value;

    // --- reCAPTCHA Validation ---
    if (!token) {
      this.errorMessage = 'Please complete the reCAPTCHA.';
      return;
    }

    // --- API Call ---
    this.loading = true;

    // Sanitize inputs
    const safeEmail = (email ?? '').toString().trim();
    const safePassword = (password ?? '').toString();

    this.sub = this.auth
      .login({ email: safeEmail, password: safePassword, token })
      .subscribe({
        next: (res: any) => {
          this.loading = false;

          // Store session token and user role
          if (res && res.token) {
            localStorage.setItem('token', res.token);
            localStorage.setItem('role', res.role);
          }

          // Handle "Remember Me"
          if (remember) {
            localStorage.setItem('savedEmail', safeEmail);
          } else {
            localStorage.removeItem('savedEmail');
          }

          // --- Role-Based Navigation ---
          if (res?.role === 'ngo') {
            this.router.navigate(['/ngo-dashboard']);
          } else if (res?.role === 'volunteer') {
            this.router.navigate(['/volunteer']);
          } else {
            // Fallback for unexpected roles
            this.errorMessage = 'Invalid user role. Please contact support.';
          }
        },
        error: (err) => {
          this.loading = false;
          console.error('Login error', err);
          // Display a user-friendly error message
          this.errorMessage =
            err?.error?.message ?? 'Invalid email or password.';

          // --- Reset reCAPTCHA ---
          // Reset the reCAPTCHA widget on failed login (e.g., wrong password)
          // so the user can try again.
          if (window && (window as any).grecaptcha?.reset) {
            try {
              (window as any).grecaptcha.reset();
              this.loginForm.patchValue({ token: '' }); // Clear token from form
            } catch {
              /* ignore reset errors if widget isn't ready */
            }
          }
        },
      });
  }

  // --- Navigation Helpers ---
  // These methods use the Router service for navigation,
  // which is preferred over `href` for a Single Page Application (SPA).

  goToForgotPassword(): void {
    this.router.navigate(['/forgot-password']);
  }

  goToSignup(): void {
    this.router.navigate(['/signup-volunteer']);
  }

  goToTerms(): void {
    this.router.navigate(['/terms-and-conditions']);
  }
}