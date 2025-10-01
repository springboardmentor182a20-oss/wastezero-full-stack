// import { Component } from '@angular/core';
// import { ActivatedRoute } from '@angular/router';

// @Component({
//   selector: 'app-register',
//   standalone: true,
//   templateUrl: './register.html',
//   styleUrls: ['./register.css']
// })
// export class Register{
//   role: string = '';

//   constructor(private route: ActivatedRoute) {
//     this.role = this.route.snapshot.paramMap.get('role') || '';
//   }
// }
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, RegisterData, VolunteerData, NGOData } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {
  role: string = '';
  
  // Common fields
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  
  // Volunteer fields
  volunteerData: VolunteerData = {
    fullName: '',
    age: 0,
    phoneNumber: '',
    location: '',
    interestArea: ''
  };
  
  // NGO fields
  ngoData: NGOData = {
    organisationName: '',
    location: '',
    description: '',
    contactPersonName: '',
    phoneNumber: '',
    website: ''
  };
  
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  currentStep: number = 1; // 1: basic info, 2: profile details

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {
    this.role = this.route.snapshot.paramMap.get('role') || '';
  }

  async onBasicRegister() {
    if (!this.email || !this.password || !this.confirmPassword) {
      this.errorMessage = 'Please fill in all fields';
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

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const registerData: RegisterData = {
        email: this.email,
        password: this.password,
        role: this.role as 'ngo' | 'volunteer'
      };

      const response = await this.authService.register(registerData).toPromise();
      
      if (response?.success) {
        this.successMessage = 'Registration successful! Please check your email to verify your account.';
        this.currentStep = 2;
      } else {
        this.errorMessage = response?.message || 'Registration failed';
      }
    } catch (error: any) {
      this.errorMessage = error.error?.message || 'An error occurred during registration';
    } finally {
      this.isLoading = false;
    }
  }

  async onCompleteRegistration() {
    if (!this.validateProfileData()) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      let response;
      if (this.role === 'volunteer') {
        const payload = { ...this.volunteerData, email: this.email };
        response = await this.authService.completeVolunteerRegistration(payload).toPromise();
      } else if (this.role === 'ngo') {
        const payload = { ...this.ngoData, email: this.email };
        response = await this.authService.completeNGORegistration(payload).toPromise();
      }

      if (response?.success) {
        this.successMessage = 'Registration completed successfully! You can now login.';
        setTimeout(() => {
            // Redirect to main page after registration completion
            this.router.navigate(['/dashboard']); // Change '/dashboard' to your main page route
        }, 2000);
      } else {
        this.errorMessage = response?.message || 'Registration completion failed';
      }
    } catch (error: any) {
      this.errorMessage = error.error?.message || 'An error occurred during registration completion';
    } finally {
      this.isLoading = false;
    }
  }

  private validateProfileData(): boolean {
    if (this.role === 'volunteer') {
      const { fullName, age, phoneNumber, location, interestArea } = this.volunteerData;
      if (!fullName || !age || !phoneNumber || !location || !interestArea) {
        this.errorMessage = 'Please fill in all volunteer fields';
        return false;
      }
      if (age < 16 || age > 100) {
        this.errorMessage = 'Age must be between 16 and 100';
        return false;
      }
    } else if (this.role === 'ngo') {
      const { organisationName, location, description, contactPersonName, phoneNumber } = this.ngoData;
      if (!organisationName || !location || !description || !contactPersonName || !phoneNumber) {
        this.errorMessage = 'Please fill in all NGO fields';
        return false;
      }
    }
    return true;
  }
}