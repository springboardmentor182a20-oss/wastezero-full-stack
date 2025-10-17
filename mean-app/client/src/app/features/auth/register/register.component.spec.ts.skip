import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { RegisterComponent } from './register.component';
import { AuthService } from '../../../shared/services/auth.service';

class MockAuthService {
  register() {
    return throwError(() => 'Account already exists');
  }
}

class MockRouter {
  navigate = jasmine.createSpy('navigate');
}

fdescribe('RegisterComponent - Existing Account', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [RegisterComponent],
      providers: [
        { provide: AuthService, useClass: MockAuthService },
        { provide: Router, useClass: MockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    fixture.detectChanges();
  });

  fit('should show "Account already exists" when registering with existing email', () => {
    component.registerForm.controls['name'].setValue('John Doe');
    component.registerForm.controls['email'].setValue('existing@test.com');
    component.registerForm.controls['password'].setValue('password123');
    component.registerForm.controls['confirmPassword'].setValue('password123');
    component.registerForm.controls['role'].setValue('volunteer');

    component.onSubmit();
    fixture.detectChanges();

    expect(component.errorMessage).toBe('Account already exists');
    expect(component.isLoading).toBeFalse();
    expect(component.isRegistrationComplete).toBeFalse();
  });

  fit('should successfully register a new account', () => {
    spyOn(authService, 'register').and.returnValue(of({ message: 'Registration successful' }));

    component.registerForm.controls['name'].setValue('Jane Doe');
    component.registerForm.controls['email'].setValue('newuser@test.com');
    component.registerForm.controls['password'].setValue('password123');
    component.registerForm.controls['confirmPassword'].setValue('password123');
    component.registerForm.controls['role'].setValue('volunteer');

    component.onSubmit();
    fixture.detectChanges();

    expect(component.successMessage).toBe('Registration successful');
    expect(component.isRegistrationComplete).toBeTrue();
    expect(component.errorMessage).toBe('');
  });
});

