import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../../shared/services/auth.service';

class MockAuthService {
  // allow overriding via spyOn when needed
  login() {
    return throwError(() => ({ error: { message: 'Invalid credentials' } }));
  }
}

class MockRouter {
  navigate = jasmine.createSpy('navigate');
}

describe('LoginComponent - Account Lock', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [LoginComponent],
      providers: [
        { provide: AuthService, useClass: MockAuthService },
        { provide: Router, useClass: MockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isLoggedIn');
  });

  it('should lock account after 5 failed login attempts', () => {
    component.loginForm.controls['email'].setValue('wrong@test.com');
    component.loginForm.controls['password'].setValue('wrong123');

    for (let i = 0; i < 5; i++) {
      component.onSubmit();
    }

    fixture.detectChanges();

    expect(component.isAccountLocked).toBeTrue();
    expect(component.errorMessage).toBe('Account locked. Try again later');
  });

  it('should reset failedAttempts after successful login and navigate to dashboard', () => {
    const router = TestBed.inject(Router) as any;
    spyOn(authService, 'login').and.returnValue(of({ user: { name: 'John' } }));

    component.loginForm.controls['email'].setValue('john@test.com');
    component.loginForm.controls['password'].setValue('correctpass');

    component.failedAttempts = 3;
    component.onSubmit();

    expect(component.failedAttempts).toBe(0);
    expect(component.isAccountLocked).toBeFalse();
    expect(localStorage.getItem('currentUser')).toBeTruthy();
    expect(localStorage.getItem('isLoggedIn')).toBe('true');
    expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should set validation error when form is invalid', () => {
    // empty form
    component.loginForm.controls['email'].setValue('invalid-email');
    component.loginForm.controls['password'].setValue('');

    component.onSubmit();

    expect(component.errorMessage).toBe('Please fill in all required fields correctly');
  });
});

