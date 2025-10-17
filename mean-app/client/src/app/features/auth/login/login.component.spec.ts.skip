import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../../shared/services/auth.service';

class MockAuthService {
  login() {
    return throwError(() => ({ error: { message: 'Invalid credentials' } }));
  }
}

class MockRouter {
  navigate = jasmine.createSpy('navigate');
}

fdescribe('LoginComponent - Account Lock', () => {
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

  fit('should lock account after 5 failed login attempts', () => {
    component.loginForm.controls['email'].setValue('wrong@test.com');
    component.loginForm.controls['password'].setValue('wrong123');

    for (let i = 0; i < 5; i++) {
      component.onSubmit();
    }

    fixture.detectChanges();

    expect(component.isAccountLocked).toBeTrue();
    expect(component.errorMessage).toBe('Account locked. Try again later');
  });

  fit('should reset failedAttempts after successful login', () => {
    spyOn(authService, 'login').and.returnValue(of({ user: { name: 'John' } }));

    component.loginForm.controls['email'].setValue('john@test.com');
    component.loginForm.controls['password'].setValue('correctpass');

    component.failedAttempts = 3;
    component.onSubmit();

    expect(component.failedAttempts).toBe(0);
    expect(component.isAccountLocked).toBeFalse();
  });
});

