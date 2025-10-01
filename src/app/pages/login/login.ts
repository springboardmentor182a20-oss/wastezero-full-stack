import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {
  email: string = '';
  password: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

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
      const response = await this.authService.login(this.email, this.password).toPromise();
      
      if (response?.success) {
        // Redirect based on user role
        const user = response.data?.user;
        if (user?.role === 'ngo') {
          this.router.navigate(['/ngo-dashboard']);
        } else if (user?.role === 'volunteer') {
          this.router.navigate(['/volunteer-dashboard']);
        } else {
          this.router.navigate(['/dashboard']);
        }
          // Always navigate to main page after login
          // Uncomment and adjust if you want a single main page:
          // this.router.navigate(['/main']);
      } else {
        this.errorMessage = response?.message || 'Login failed';
      }
    } catch (error: any) {
      this.errorMessage = error.error?.message || 'An error occurred during login';
    } finally {
      this.isLoading = false;
    }
  }
}
