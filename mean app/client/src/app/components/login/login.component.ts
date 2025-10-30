import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  email: string = '';
  password: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';


  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    console.log('LoginComponent initialized');
  }

  selectRole(role: string) {
    this.router.navigate(['/register', role]);
  }

  async onLogin() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      this.authService.login(this.email, this.password).subscribe({
        next: (response : any) => {
          console.log('Login successful, redirecting to dashboard...');
          this.isLoading = false;
          this.errorMessage = '';
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
        if (error.status === 403) {
          // Account locked or temporarily blocked
          this.errorMessage = error.error?.message || '🚫 Account locked. Please try again later.';
        } else if (error.status === 401) {
          // Invalid credentials
          this.errorMessage = '❌ Invalid email or password.';
        } else {

          this.errorMessage = error.message || 'An error occurred during login';
        }
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    } catch (error: any) {
      console.error('Login error:', error);
      this.errorMessage = error.message || 'An error occurred during login';
      this.isLoading = false;
    }
  }
}
