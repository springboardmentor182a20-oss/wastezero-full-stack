import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, RegisterRequest } from '../../../shared/services/auth.service';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnDestroy {
  registerForm: FormGroup;
  selectedRole: string = 'volunteer';
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  isRegistrationComplete: boolean = false;
  isAccountVerified: boolean = false;
  userEmail: string = '';
  private pollingSubscription?: Subscription;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
      role: ['volunteer', Validators.required],
      location: [''],
      bio: [''],
      skills: [''],
      availability: [''],
      organizationName: [''],
      organizationDescription: [''],
      website: ['']
    });
  }

  onRoleChange(event: any) {
    this.selectedRole = event.target.value;
  }

  onSubmit() {
    if (this.registerForm.valid) {
      // Check if passwords match
      const password = this.registerForm.get('password')?.value;
      const confirmPassword = this.registerForm.get('confirmPassword')?.value;
      
      if (password !== confirmPassword) {
        this.errorMessage = 'Passwords do not match';
        return;
      }

      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      // Prepare registration data
      const registrationData: RegisterRequest = {
        name: this.registerForm.get('name')?.value,
        email: this.registerForm.get('email')?.value,
        password: password,
        role: this.registerForm.get('role')?.value,
        
        // Include all additional fields if they have values
        ...(this.registerForm.get('location')?.value && { 
          location: this.registerForm.get('location')?.value 
        }),
        ...(this.registerForm.get('bio')?.value && { 
          bio: this.registerForm.get('bio')?.value 
        }),
        ...(this.registerForm.get('skills')?.value && { 
          skills: this.registerForm.get('skills')?.value 
        }),
        ...(this.registerForm.get('availability')?.value && { 
          availability: this.registerForm.get('availability')?.value 
        }),
        ...(this.registerForm.get('organizationName')?.value && { 
          organizationName: this.registerForm.get('organizationName')?.value 
        }),
        ...(this.registerForm.get('organizationDescription')?.value && { 
          organizationDescription: this.registerForm.get('organizationDescription')?.value 
        }),
        ...(this.registerForm.get('website')?.value && { 
          website: this.registerForm.get('website')?.value 
        })
      };

      // Call registration API
      this.authService.register(registrationData).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.successMessage = response.message;
          this.isRegistrationComplete = true;
          this.userEmail = registrationData.email;
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error;
        }
      });
    } else {
      this.errorMessage = 'Please fill in all required fields correctly';
    }
  }



  ngOnDestroy() {
    if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
    }
  }

  goToLogin() {
    this.router.navigate(['/auth/login']);
  }
}
