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

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let authService: AuthService;
  let router: Router;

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
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  afterEach(() => {
    // cleanup any possible persisted state
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isLoggedIn');
  });

  it('should show password mismatch error', () => {
    component.registerForm.controls['name'].setValue('John Doe');
    component.registerForm.controls['email'].setValue('john@test.com');
    component.registerForm.controls['password'].setValue('password123');
    component.registerForm.controls['confirmPassword'].setValue('different');
    component.registerForm.controls['role'].setValue('volunteer');

    component.onSubmit();

    expect(component.errorMessage).toBe('Passwords do not match');
    expect(component.isRegistrationComplete).toBeFalse();
  });

  it('should show API error when registration fails', () => {
    // Mock register to throw
    spyOn(authService, 'register').and.returnValue(throwError(() => 'Account already exists'));

    component.registerForm.controls['name'].setValue('John Doe');
    component.registerForm.controls['email'].setValue('existing@test.com');
    component.registerForm.controls['password'].setValue('password123');
    component.registerForm.controls['confirmPassword'].setValue('password123');
    component.registerForm.controls['role'].setValue('volunteer');

    component.onSubmit();

    expect(component.errorMessage).toBe('Account already exists');
    expect(component.isLoading).toBeFalse();
    expect(component.isRegistrationComplete).toBeFalse();
  });

  it('should set successMessage and isRegistrationComplete on successful registration', () => {
    spyOn(authService, 'register').and.returnValue(of({ message: 'Registration successful' }));

    component.registerForm.controls['name'].setValue('Jane Doe');
    component.registerForm.controls['email'].setValue('newuser@test.com');
    component.registerForm.controls['password'].setValue('password123');
    component.registerForm.controls['confirmPassword'].setValue('password123');
    component.registerForm.controls['role'].setValue('volunteer');

    component.onSubmit();

    expect(component.successMessage).toBe('Registration successful');
    expect(component.isRegistrationComplete).toBeTrue();
    expect(component.errorMessage).toBe('');
    expect(component.userEmail).toBe('newuser@test.com');
  });

  it('goToLogin should navigate to login route', () => {
    component.goToLogin();
    expect((router as any).navigate).toHaveBeenCalledWith(['/auth/login']);
  });
});

