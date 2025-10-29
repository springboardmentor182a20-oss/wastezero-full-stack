import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, LoginRequest } from '../../../shared/services/auth.service';
import { StorageService } from '../../../shared/services/storage.service';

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
    private router: Router,
    private storageService: StorageService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });

    // Show storage mode info
    const storageMode = this.storageService.getStorageMode();
    console.log('🔐 Storage Mode:', storageMode);

    // Check if already logged in
    const existingUser = this.storageService.getUser();
    if (existingUser) {
      console.warn('⚠️ Already logged in as:', existingUser);
      
      // In SESSION mode, allow multiple logins in different tabs
      if (storageMode.mode === 'SESSION') {
        console.log('💡 SESSION mode: You can login with different account in this tab');
      } else {
        // In LOCAL mode, warn about overwriting
        const shouldContinue = confirm(
          `You are already logged in as ${existingUser.name} (${existingUser.role}).\n\n` +
          `Do you want to logout and login with a different account?\n\n` +
          `💡 Tip: To use multiple accounts simultaneously, open a new Incognito window or use a different browser.`
        );
        
        if (!shouldContinue) {
          this.router.navigate(['/dashboard']);
        }
      }
    }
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

          console.log('Login response:', response);

          // Store user data in storage
          if (response.user) {
            // Clear any existing user data first to prevent conflicts
            this.storageService.clearAuth();
            
            // Normalize the user object - backend sends 'id', we need '_id'
            const userData = {
              ...response.user,
              _id: response.user.id || response.user._id // Handle both formats
            };
            
            console.log('✅ Storing NEW user data:', userData);
            this.storageService.setUser(userData);
            this.storageService.setToken(response.token);
            this.storageService.setLoggedIn(true);
            
            console.log('📦 Storage after login:', {
              currentUser: this.storageService.getUser(),
              token: this.storageService.getToken(),
              isLoggedIn: this.storageService.isLoggedIn(),
              mode: this.storageService.getStorageMode()
            });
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
 
