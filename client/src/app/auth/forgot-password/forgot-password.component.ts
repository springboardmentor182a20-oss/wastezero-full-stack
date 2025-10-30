// client/src/app/auth/forgot-password/forgot-password.component.ts

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms'; 
import { AuthService } from '../../services/auth.service';
import { UiService } from '../../services/ui.service';
import { firstValueFrom } from 'rxjs'; // ✅ NEW: Import firstValueFrom for modern promise conversion

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
  // --- Services ---
  private authService = inject(AuthService);
  private uiService = inject(UiService);

  // --- State Variables ---
  email: string = ''; 
  loading: boolean = false;
  
  // 1: Enter Email, 2: Check Email (Success)
  currentStep: 1 | 2 = 1; 
  
  // Used in step 2 to display the email the link was sent to
  sentEmail: string = ''; 

  constructor() {}

  /**
   * Handles the submission of the "Reset Password" form.
   */
  async sendResetLink(): Promise<void> {
    if (!this.email) {
      this.uiService.showToast('Please enter your email address.', 'warning');
      return;
    }

    this.loading = true;
    try {
      // ✅ FIX: Using firstValueFrom for modern, safer promise conversion
      const response = await firstValueFrom(this.authService.forgotPassword(this.email));

      // ✅ FIX: Safely check if response object exists before accessing 'message'
      const message = response?.message || 'Password reset link sent.';

      // On successful response (backend returns a message even if email isn't found for security)
      this.sentEmail = this.email;
      this.currentStep = 2; // Transition to the 'Check Your Email' state
      this.uiService.showToast(message, 'success');
      
    } catch (error: any) {
      const errorMessage = error.error?.message || 'Failed to send reset link. Please try again.';
      this.uiService.showToast(errorMessage, 'error');
    } finally {
      this.loading = false;
    }
  }

  /**
   * Resets the component state to go back to the 'Enter Email' step.
   */
  tryAgain(): void {
    this.currentStep = 1;
    this.email = this.sentEmail; // Keep the email pre-filled
  }
}
