import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RegisterComponent } from './register.component';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let authService: AuthService;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [RegisterComponent, HttpClientTestingModule], // Import HttpClientTestingModule
      providers: [
        { provide: Router, useValue: routerSpy }, // Mock Router
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should select role correctly', () => {
    component.selectRole('volunteer');
    expect(component.role).toBe('volunteer');
    expect(component.errorMessage).toBe('');
  });

  it('should move to next step if role is selected', () => {
    component.role = 'ngo';
    component.nextStep();
    expect(component.currentStep).toBe(1);
  });

  it('should clear form when previousStep is called', () => {
    component.email = 'test@test.com';
    component.previousStep();
    expect(component.email).toBe('');
    expect(component.currentStep).toBe(0);
  });

  it('should show error if required fields are empty', () => {
    component.onRegister();
    expect(component.errorMessage).toBe('Please fill in all required fields');
  });

  it('should show error if passwords do not match', () => {
    component.email = 'test@test.com';
    component.password = '123456';
    component.confirmPassword = '654321';
    component.role = 'volunteer';
    component.onRegister();
    expect(component.errorMessage).toBe('Passwords do not match');
  });

  it('should handle AuthService.register error', () => {
    spyOn(authService, 'register').and.returnValue(throwError(() => ({ message: 'Server error' })));

    component.email = 'test@test.com';
    component.password = '123456';
    component.confirmPassword = '123456';
    component.role = 'volunteer';

    component.onRegister();

    expect(component.errorMessage).toBe('Server error');
    expect(component.isLoading).toBe(false);
  });

  it('should navigate to login', () => {
    component.goToLogin();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should call AuthService.register and navigate on success', fakeAsync(() => {
    component.email = 'test@example.com';
    component.password = '123456';
    component.confirmPassword = '123456';
    component.role = 'volunteer';
    authService.register = jasmine.createSpy().and.returnValue(of({}));
    component.onRegister();
    expect(authService.register).toHaveBeenCalled();
    tick(2000);
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/dashboard']);
  }));

  it('should show error on registration failure', () => {
    component.email = 'test@example.com';
    component.password = '123456';
    component.confirmPassword = '123456';
    component.role = 'ngo';
    authService.register = jasmine.createSpy().and.returnValue(throwError(() => ({ message: 'Registration failed' })));
    component.onRegister();
    expect(component.errorMessage).toBe('Registration failed');
    expect(component.isLoading).toBeFalse();
  });
});
