import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: AuthService;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [LoginComponent, HttpClientTestingModule], // HttpClient provided
      providers: [
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    fixture.detectChanges();
  });

  it('should show error if fields are empty', () => {
    component.email = '';
    component.password = '';
    component.onLogin();
    expect(component.errorMessage).toBe('Please fill in all fields');
  });

  it('should login successfully and navigate to dashboard', () => {
    spyOn(authService, 'login').and.returnValue(of({ 
        success: true,
        message: 'Login successful',
        token: 'fake-token' 
    }));

    component.email = 'test@example.com';
    component.password = '123456';
    component.onLogin();

    expect(authService.login).toHaveBeenCalledWith('test@example.com', '123456');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/dashboard']);
    expect(component.errorMessage).toBe('');
  });

  it('should handle login error', () => {
    spyOn(authService, 'login').and.returnValue(throwError(() => ({ message: 'Invalid credentials' })));

    component.email = 'test@example.com';
    component.password = 'wrongpass';
    component.onLogin();

    expect(component.errorMessage).toBe('Invalid credentials');
    expect(component.isLoading).toBe(false);
  });
});

