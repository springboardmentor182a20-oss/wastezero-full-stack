import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, LoginRequest } from '../../../shared/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading: boolean = false;
  errorMessage: string = '';
  needsVerification: boolean = false;

 group-A-features/unittesting-SatyaMythri
  // 🔹 Add these two
  failedAttempts = 0;
  isAccountLocked = false;

 main-group-A
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
 group-A-features/unittesting-SatyaMythri
    // 🔹 If already locked, don’t allow login
    if (this.isAccountLocked) {
      this.errorMessage = 'Account locked. Try again later';
      return;
    }

 main-group-A
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const loginData: LoginRequest = {
        email: this.loginForm.get('email')?.value,
        password: this.loginForm.get('password')?.value
      };

      this.authService.login(loginData).subscribe({
        next: (response) => {
          this.isLoading = false;
 group-A-features/unittesting-SatyaMythri
          this.failedAttempts = 0;   // 🔹 reset attempts on success


          // Store user data in localStorage
 main-group-A
          if (response.user) {
            localStorage.setItem('currentUser', JSON.stringify(response.user));
            localStorage.setItem('isLoggedIn', 'true');
          }
 group-A-features/unittesting-SatyaMythri


          // Redirect to dashboard or home page
 main-group-A
          this.router.navigate(['/dashboard']);
        },
        error: (errorResponse) => {
          this.isLoading = false;
 group-A-features/unittesting-SatyaMythri
          this.failedAttempts++;     // 🔹 count failed attempt

          if (this.failedAttempts >= 5) {
            this.isAccountLocked = true;
            this.errorMessage = 'Account locked. Try again later';
            return;
          }


          
          // Check if it's a verification error
 main-group-A
          if (errorResponse.error && errorResponse.error.needsVerification) {
            this.needsVerification = true;
            this.errorMessage = errorResponse.error.message;
          } else {
            this.needsVerification = false;
 group-A-features/unittesting-SatyaMythri
            this.errorMessage =
              typeof errorResponse === 'string'
                ? errorResponse
                : errorResponse.error?.message || 'An error occurred during login.';

            this.errorMessage = typeof errorResponse === 'string' ? errorResponse : 
                               (errorResponse.error?.message || 'An error occurred during login.');
 main-group-A
          }
        }
      });
    } else {
      this.errorMessage = 'Please fill in all required fields correctly';
    }
  }
}
 group-A-features/unittesting-SatyaMythri



 main-group-A
