import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  // Form data
  email: string = '';
  username: string = '';
  password: string = '';
  confirmPassword: string = '';
  role: 'volunteer' | 'ngo' | '' = '';

    // NGO-specific fields
  organizationName = '';
  organizationDescription = '';

  // Volunteer-specific fields
  skills: string[] = [];
  experienceLevel = '';
  
  // UI state
  currentStep: number = 0; // 0: role selection, 1: registration form
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  skillInput = ''; // For input binding

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    console.log('RegisterComponent initialized');
  }

  selectRole(selectedRole: 'volunteer' | 'ngo') {
    this.role = selectedRole;
    this.errorMessage = '';
  }

  nextStep() {
    if (this.role) {
      this.currentStep = 1;
    }
  }

  previousStep() {
    this.currentStep = 0;
    this.clearForm();
  }

  clearForm() {
    this.email = '';
    this.username = '';
    this.password = '';
    this.confirmPassword = '';
    this.organizationName = '';
    this.organizationDescription = '';
    this.skills = [];
    this.experienceLevel = '';
    this.errorMessage = '';
    this.successMessage = '';
  }

    addSkill() {
    if (this.skillInput.trim()) {
      this.skills.push(this.skillInput.trim());
      this.skillInput = '';
    }
  }

  removeSkill(index: number) {
    this.skills.splice(index, 1);
  }

  onRegister() {
    // Validation
    if (!this.email || !this.password || !this.confirmPassword ) {
      this.errorMessage = 'Please fill in all required fields';
      return;
    }

    if (!this.username){
      this.errorMessage = 'Provide a valid Username';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters long';
      return;
    }

    if (!this.role) {
      this.errorMessage = 'Please select a role';
      return;
    }

    // Role-specific validation
    if (this.role === 'ngo') {
      if (!this.organizationName || !this.organizationDescription) {
        this.errorMessage = 'Please fill in organization details';
        return;
      }
    }

    if (this.role === 'volunteer') {
      if (!this.skills || !this.experienceLevel) {
        this.errorMessage = 'Please add your skills and experience level';
        return;
      }
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Prepare registration data
    const registrationData :any = {
      email: this.email.trim(),
      password: this.password,
      role: this.role,
      username: this.username.trim() || this.email.split('@')[0]
    };

    if (this.role === 'ngo') {
      registrationData.organizationName = this.organizationName.trim();
      registrationData.organizationDescription = this.organizationDescription.trim();
    } else if (this.role === 'volunteer') {
      registrationData.skills = this.skills;
      registrationData.experienceLevel = this.experienceLevel;
    }

    console.log('Registration Data Sent:', registrationData);

    // Call AuthService to register
    this.authService.register(registrationData).subscribe({
      next: (response: any) => {
        console.log('Registration successful:', response);
        this.successMessage = 'Account created successfully! Redirecting to dashboard...';
        
        // Redirect to dashboard after short delay
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 2000);
      },
      error: (error: any) => {
        console.error('Registration error:', error);
        this.errorMessage = error.message || 'Registration failed. Please try again.';
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  // Navigation to login
  goToLogin() {
    this.router.navigate(['/login']);
  }
}