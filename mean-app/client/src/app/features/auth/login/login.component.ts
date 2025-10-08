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

 
  // 🔹 Add these two
  failedAttempts = 0;
  isAccountLocked = false;

 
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
 
    // 🔹 If already locked, don’t allow login
    if (this.isAccountLocked) {
      this.errorMessage = 'Account locked. Try again later';
      return;
    }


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
 
          this.failedAttempts = 0;   // 🔹 reset attempts on success


          // Store user data in localStorage
 
          if (response.user) {
            localStorage.setItem('currentUser', JSON.stringify(response.user));
            localStorage.setItem('isLoggedIn', 'true');
          }



          // Redirect to dashboard or home page

          this.router.navigate(['/dashboard']);
        },
        error: (errorResponse) => {
          this.isLoading = false;

          this.failedAttempts++;     // 🔹 count failed attempt

          if (this.failedAttempts >= 5) {
            this.isAccountLocked = true;
            this.errorMessage = 'Account locked. Try again later';
            return;
          }


          
          // Check if it's a verification error

          if (errorResponse.error && errorResponse.error.needsVerification) {
            this.needsVerification = true;
            this.errorMessage = errorResponse.error.message;
          } else {
            this.needsVerification = false;
 
            this.errorMessage =
              typeof errorResponse === 'string'
                ? errorResponse
                : errorResponse.error?.message || 'An error occurred during login.';

            this.errorMessage = typeof errorResponse === 'string' ? errorResponse : 
                               (errorResponse.error?.message || 'An error occurred during login.');

          }
        }
      });
    } else {
      this.errorMessage = 'Please fill in all required fields correctly';
    }
  }
}
 
