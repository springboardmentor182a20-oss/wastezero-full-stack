import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <div class="verification-card">
        <div *ngIf="isLoading" class="loading">
          <h2>Verifying your email...</h2>
          <p>Please wait while we verify your email address.</p>
        </div>
        
        <div *ngIf="!isLoading && verificationResult.success" class="success">
          <h2>✅ Email Verified!</h2>
          <p>{{ verificationResult.message }}</p>
          <p>You can now login to your account.</p>
          <button (click)="goToLogin()" class="btn-primary">Go to Login</button>
        </div>
        
        <div *ngIf="!isLoading && !verificationResult.success" class="error">
          <h2>❌ Verification Failed</h2>
          <p>{{ verificationResult.message }}</p>
          <p>The verification link may have expired or is invalid.</p>
          <button (click)="goToLogin()" class="btn-primary">Go to Login</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background: url('/assets/bg.jpg') no-repeat center center fixed;
      background-size: cover;
    }
    
    .verification-card {
      background: rgba(255,255,255,0.95);
      border-radius: 20px;
      box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
      padding: 40px;
      text-align: center;
      max-width: 500px;
      width: 90%;
    }
    
    .loading, .success, .error {
      padding: 20px;
    }
    
    h2 {
      color: #1b5e20;
      margin-bottom: 20px;
      font-size: 2rem;
    }
    
    p {
      color: #333;
      margin-bottom: 15px;
      font-size: 1.1rem;
    }
    
    .btn-primary {
      background: #009688;
      color: white;
      border: none;
      border-radius: 8px;
      padding: 12px 24px;
      font-size: 1rem;
      font-weight: bold;
      cursor: pointer;
      transition: background 0.2s;
      margin-top: 20px;
    }
    
    .btn-primary:hover {
      background: #00796b;
    }
    
    .success h2 {
      color: #155724;
    }
    
    .error h2 {
      color: #dc3545;
    }
  `]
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
}
