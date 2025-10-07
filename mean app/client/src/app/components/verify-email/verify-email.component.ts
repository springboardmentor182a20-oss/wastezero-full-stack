import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './verify-email.component.html',
  styleUrls: ['./verify-email.component.css']
})
export class VerifyEmailComponent implements OnInit {
  isLoading = true;
  verificationResult = { success: false, message: '' };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.verifyEmail();
  }

  async verifyEmail() {
    const token = this.route.snapshot.queryParams['token'];
    
    if (!token) {
      this.isLoading = false;
      this.verificationResult = {
        success: false,
        message: 'No verification token provided'
      };
      return;
    }

    try {
      const response = await this.authService.verifyEmail(token).toPromise();
      
      this.verificationResult = {
        success: response?.success || false,
        message: response?.message || 'Verification completed'
      };
    } catch (error: any) {
      console.error('Email verification error:', error);
      this.verificationResult = {
        success: false,
        message: error.error?.message || 'An error occurred during verification'
      };
    } finally {
      this.isLoading = false;
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  goToHome() {
    this.router.navigate(['/']);
  }
}
