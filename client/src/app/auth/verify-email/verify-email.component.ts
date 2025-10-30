import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { finalize } from 'rxjs/operators'; // Import finalize for robust loading state management

// Define a type for the status message to help with dynamic styling in the template
type MessageType = {
  text: string;
  isError: boolean;
};

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './verify-email.component.html',
  styleUrls: ['./verify-email.component.css']
})
export class VerifyEmailComponent {
  verifyForm: FormGroup;              // Reactive form for 6-digit verification code
  email: string;                      // Email passed from signup (volunteer/ngo)
  isLoading = false;                  // Loader flag to disable buttons during API calls
  message: MessageType | null = null; // Status message object to show user (text and error status)

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    // Retrieve email passed via router navigation state (from signup page)
    this.email = history.state.email || '';

    // Build reactive form with a single "code" input
    this.verifyForm = this.fb.group({
      code: [
        '',
        [
          Validators.required,          // Mandatory
          Validators.minLength(6),      // Must be exactly 6 characters
          Validators.maxLength(6),      // Not more than 6 characters
          Validators.pattern(/^[0-9]+$/) // Only numbers allowed
        ]
      ]
    });
  }

  /**
   * Triggered when user clicks "Verify Email" button
   * - Calls backend to verify the entered code
   * - Navigates to success page or shows error
   */
  onVerify(): void {
    // Check form validity before proceeding
    if (this.verifyForm.invalid) {
      this.message = {
        text: '⚠️ Please enter a valid 6-digit code.',
        isError: true
      };
      return;
    }

    this.isLoading = true;
    this.message = null; // Clear previous message
    const code = this.verifyForm.value.code;

    this.auth.verifyCode(this.email, code).pipe(
      // Use finalize to set isLoading = false in all cases (success or error)
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: (res: any) => { // Use 'any' as the response structure is not explicitly defined
        this.message = {
          text: '✅ Email Verified!',
          isError: false
        };

        // Retrieve accountType from router state (must be set from signup)
        const accountType = history.state.accountType || null;

        // Save to localStorage as fallback
        if (accountType) {
          localStorage.setItem('accountType', accountType);
        }

        // Navigate to email-verified confirmation page
        this.router.navigate(['/email-verified'], {
          state: { email: this.email }
        });
      },
      error: (err: any) => { // Use 'any' for the error object for robustness
        // Display backend error message or a default failure message
        const errorMessage = err.error?.message || '❌ Verification failed. Try again.';
        this.message = {
          text: errorMessage,
          isError: true
        };
      }
    });
  }

  /**
   * Triggered when user clicks "Resend Code"
   * - Requests backend to send a fresh 6-digit code
   * - Updates message to inform user
   */
  resendCode(): void {
    if (!this.email) {
      this.message = {
        text: '⚠️ No email found. Please sign up again.',
        isError: true
      };
      return;
    }

    this.isLoading = true;
    this.message = null; // Clear previous message

    this.auth.resendCode(this.email).pipe(
      // Use finalize to set isLoading = false in all cases (success or error)
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: () => {
        this.message = {
          text: '📩 A new verification code has been sent to your email.',
          isError: false
        };
      },
      error: (err: any) => {
        // Display backend error message or a default failure message
        const errorMessage = err.error?.message || '⚠️ Failed to resend code. Try again.';
        this.message = {
          text: errorMessage,
          isError: true
        };
      }
    });
  }

  /**
   * Go back to the respective signup page (volunteer or NGO)
   * - Simply navigates back while retaining entered email
   */
  goBackToSignup(): void {
    this.router.navigate(['/signup-volunteer'], {
      state: { email: this.email }
    });
  }
}