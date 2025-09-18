import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  selectedRole: string = 'volunteer';

  constructor(private fb: FormBuilder) {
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
      console.log('Registration Data:', this.registerForm.value);
      // TODO: Call API
    }
  }
}
