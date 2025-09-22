import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth.service';

@Component({
  selector: 'app-verification',
  templateUrl: './verification.component.html',
  styleUrls: ['./verification.component.css']
})
export class VerificationComponent implements OnInit {
  isVerifying: boolean = true;
  verificationSuccess: boolean = false;
  errorMessage: string = '';
  
  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // Get token from URL query parameters
    const token = this.route.snapshot.queryParams['token'];
    
    if (token) {
      this.verifyEmail(token);
    } else {
      this.isVerifying = false;
      this.errorMessage = 'Invalid verification link. No token provided.';
    }
  }

  private verifyEmail(token: string) {
    this.authService.verifyEmail(token).subscribe({
      next: (response) => {
        this.isVerifying = false;
        this.verificationSuccess = true;
      },
      error: (error) => {
        this.isVerifying = false;
        this.errorMessage = error;
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/auth/login']);
  }
}