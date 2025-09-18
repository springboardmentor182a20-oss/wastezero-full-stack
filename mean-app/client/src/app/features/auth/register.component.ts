import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService, User } from '../../core/user.service';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="register-container">
      <h2>Register</h2>
      <form (ngSubmit)="registerUser()" class="register-form">
        <input type="text" [(ngModel)]="name" name="name" placeholder="Full Name" required>
        <input type="email" [(ngModel)]="email" name="email" placeholder="Email" required>
        <input type="password" [(ngModel)]="password" name="password" placeholder="Password" required>
        <select [(ngModel)]="role" name="role" required>
          <option value="" disabled selected>Select Role</option>
          <option value="Volunteer">Volunteer</option>
          <option value="NGO">NGO</option>
        </select>

        <!-- Optional NGO Fields -->
        <div *ngIf="role === 'NGO'">
          <input type="text" [(ngModel)]="organization_name" name="organization_name" placeholder="Organization Name">
          <input type="text" [(ngModel)]="organization_description" name="organization_description" placeholder="Organization Description">
          <input type="text" [(ngModel)]="website_url" name="website_url" placeholder="Website URL">
        </div>

        <button type="submit">Register</button>
      </form>
      <p class="login-link">
        Already have an account? <a routerLink="/login">Login here</a>
      </p>
    </div>
  `,
  styles: [`
    .register-container {
      max-width: 400px;
      margin: 60px auto;
      padding: 30px;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
      text-align: center;
      font-family: Arial, sans-serif;
    }
    h2 {
      margin-bottom: 20px;
      color: #333;
    }
    .register-form {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
    input, select {
      padding: 10px;
      border-radius: 6px;
      border: 1px solid #ccc;
      font-size: 16px;
    }
    input:focus, select:focus {
      outline: none;
      border-color: #28a745;
      box-shadow: 0 0 5px rgba(40,167,69,0.5);
    }
    button {
      padding: 12px;
      border: none;
      border-radius: 6px;
      background-color: #28a745;
      color: white;
      font-size: 16px;
      cursor: pointer;
      transition: background-color 0.3s ease;
    }
    button:hover {
      background-color: #1e7e34;
    }
    .login-link {
      margin-top: 15px;
      font-size: 14px;
    }
    .login-link a {
      color: #28a745;
      text-decoration: none;
    }
    .login-link a:hover {
      text-decoration: underline;
    }
  `]
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  role: 'Volunteer' | 'NGO' | undefined;
  organization_name = '';
  organization_description = '';
  website_url = '';

  constructor(private userService: UserService, private router: Router) {}

  registerUser() {
    if (!this.role) {
      alert('Please select a role');
      return;
    }

    const user: User = {
      name: this.name,
      email: this.email,
      password: this.password,
      role: this.role, // now guaranteed to be 'Volunteer' or 'NGO'
      organization_name: this.organization_name,
      organization_description: this.organization_description,
      website_url: this.website_url
    };

    this.userService.register(user).subscribe({
      next: res => {
        alert('Registration successful');
        this.router.navigate(['/login']);
      },
      error: err => {
        alert('Error: ' + err.error.message);
      }
    });
  }
}
