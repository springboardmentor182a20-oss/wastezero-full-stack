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

/**
 * Helper function to dynamically load the reCAPTCHA script.
 * It uses the 'render=explicit' parameter, meaning we must call grecaptcha.render() ourselves.
 * @param callback The function to execute once the script is loaded and ready.
 */
function loadRecaptchaScript(callback: () => void): void {
  // Check if the script is already loaded
  if ((window as any).grecaptcha) {
    callback();
    return;
  }
  
  // Check if the script tag is already in the DOM
  const scriptId = 'recaptcha-script';
  if (document.getElementById(scriptId)) {
    // If tag exists, re-attach the load listener
    document.getElementById(scriptId)?.addEventListener('load', callback);
    return;
  }

  // Inject the script tag into the head
  const script = document.createElement('script');
  script.id = scriptId;
  // Note: onload=onloadCallback tells the Google script which global function to call when ready
  script.src = `https://www.google.com/recaptcha/api.js?onload=onloadCallback&render=explicit`;
  script.async = true;
  script.defer = true;
  script.onload = callback; // Although the script itself calls onloadCallback, this is a fallback for robust loading
  document.head.appendChild(script);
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
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  // --- reCAPTCHA Configuration ---
  // 🚨 IMPORTANT: Replace with your actual Google reCAPTCHA site key
  private recaptchaSiteKey = '6LfujtQrAAAAALNm6muQFhOGoXKBCseX_wsx2Gyi'; 
  // The ID of the HTML element where the reCAPTCHA widget will be rendered
  private recaptchaContainerId = 'recaptcha-login-container';
  // Stores the ID of the rendered widget for programmatic reset
  private recaptchaWidgetId: number | null = null;
  // Global callback for when the reCAPTCHA script has loaded
  private _onloadCallback: (() => void) | null = null;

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
  // The global handler is no longer needed as the widget's 'callback' property
  // directly sets the token via the `onCaptchaResolved` function defined below.
  private _recaptchaHandler: ((e: any) => void) | null = null; // Kept for consistency if original code needs it

  /**
   * Defines the explicit reCAPTCHA widget rendering logic.
   */
  private renderRecaptcha(): void {
    if ((window as any).grecaptcha && this.recaptchaWidgetId === null) {
        try {
            // Explicitly render the reCAPTCHA widget into the container element
            this.recaptchaWidgetId = (window as any).grecaptcha.render(
                this.recaptchaContainerId,
                {
                    'sitekey': this.recaptchaSiteKey,
                    // Define a callback function to run when the user completes the reCAPTCHA
                    'callback': (token: string) => {
                        this.loginForm.patchValue({ token });
                    },
                    'theme': 'light' // Customize theme if needed
                }
            );
        } catch (e) {
            console.error('reCAPTCHA rendering failed:', e);
        }
    }
  }

  ngOnInit(): void {
    // --- Populate "Remember Me" ---
    const savedEmail = localStorage.getItem('savedEmail');
    if (savedEmail) {
      this.loginForm.patchValue({ email: savedEmail, remember: true });
    }

    // --- reCAPTCHA Handling ---
    
    // 1. Define the global onload callback that the script uses to know when to render.
    // This function will be called by the external Google script when it's fully loaded.
    const onloadHandler = () => {
      this.renderRecaptcha();
    };
    (window as any).onloadCallback = onloadHandler;
    this._onloadCallback = onloadHandler;

    // 2. Load the reCAPTCHA script dynamically.
    loadRecaptchaScript((window as any).onloadCallback);

    // Note: The previous mechanism using CustomEvents and _recaptchaHandler is now obsolete
    // because the widget's 'callback' property handles token setting directly.
  }

  ngOnDestroy(): void {
    // --- Cleanup ---
    // 1. Clean up the global onload callback function
    if ((window as any).onloadCallback) {
        (window as any).onloadCallback = null;
    }

    // 2. Clean up the old global onCaptchaResolved if it was used elsewhere
    if ((window as any).onCaptchaResolved) {
      (window as any).onCaptchaResolved = null;
    }

    // 3. Clean up the old CustomEvent listener (if it exists)
    if (this._recaptchaHandler) {
      window.removeEventListener(
        'recaptchaResolved',
        this._recaptchaHandler as EventListener
      );
    }
    
    // 4. Unsubscribe from any active auth service subscriptions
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
      .login({ email: safeEmail, password: safePassword, token: token ?? '' }) // Ensure token is passed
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
          // Use the widget ID to reset the widget programmatically on failed login.
          if (this.recaptchaWidgetId !== null && (window as any).grecaptcha?.reset) {
            try {
              (window as any).grecaptcha.reset(this.recaptchaWidgetId);
              this.loginForm.patchValue({ token: '' }); // Clear token from form
            } catch {
              /* ignore reset errors if widget isn't ready */
            }
          }
        },
      });
  }

  // --- Navigation Helpers ---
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