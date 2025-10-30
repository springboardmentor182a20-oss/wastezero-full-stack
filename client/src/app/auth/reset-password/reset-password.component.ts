import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { UiService } from '../../services/ui.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent implements OnInit {
  // Services
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private uiService = inject(UiService);

  // State
  resetToken: string | null = null;
  newPassword: string = '';
  confirmPassword: string = '';
  loading: boolean = false;
  
  // UI Steps: 'form', 'success', 'error'
  step: 'form' | 'success' | 'error' = 'form';
  errorMessage: string = 'The reset link is invalid or has expired.';


  ngOnInit(): void {
    // Extract the token from the URL (path: 'reset-password/:token')
    this.route.paramMap.subscribe(params => {
      this.resetToken = params.get('token');
      if (!this.resetToken) {
        this.step = 'error';
        this.errorMessage = 'Missing password reset token in the link.';
        this.uiService.showToast(this.errorMessage, 'error');
      }
    });
  }

  /**
   * Computed property to check if the two password fields match.
   */
  get passwordMismatch(): boolean {
    // Only check if both fields have content and they don't match
    return (this.newPassword.length > 0 && this.confirmPassword.length > 0) && 
           this.newPassword !== this.confirmPassword;
  }

  /**
   * Submits the new password along with the token to the backend for final reset.
   */
  async resetPassword(): Promise<void> {
    if (this.passwordMismatch || !this.resetToken || this.newPassword.length < 8) {
      this.uiService.showToast('Please check your input: passwords must match and be at least 8 characters long.', 'error');
      return;
    }

    this.loading = true;
    try {
      // Call the dedicated resetPassword API endpoint
      const response = await firstValueFrom(this.authService.resetPassword(this.resetToken, this.newPassword));

      this.step = 'success';
      this.uiService.showToast(response?.message || 'Password reset successful!', 'success');

    } catch (error: any) {
      const apiMessage = error.error?.message || 'The reset link is invalid or has expired. Please request a new one.';
      this.errorMessage = apiMessage;
      this.step = 'error';
      this.uiService.showToast(apiMessage, 'error');
    } finally {
      this.loading = false;
    }
  }
}
