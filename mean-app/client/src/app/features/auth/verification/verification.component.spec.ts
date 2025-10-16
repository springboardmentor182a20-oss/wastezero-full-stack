import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { VerificationComponent } from './verification.component';
import { AuthService } from '../../../shared/services/auth.service';

describe('VerificationComponent', () => {
  let component: VerificationComponent;
  let fixture: ComponentFixture<VerificationComponent>;
  let authSpy: jasmine.SpyObj<AuthService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    authSpy = jasmine.createSpyObj('AuthService', ['verifyEmail']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      declarations: [VerificationComponent],
      providers: [
        { provide: AuthService, useValue: authSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParams: {} } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(VerificationComponent);
    component = fixture.componentInstance;
  });

  it('should show error when token missing', () => {
    // ActivatedRoute snapshot has no token by default from provider above
    component.ngOnInit();
    expect(component.isVerifying).toBeFalse();
    expect(component.errorMessage).toContain('Invalid verification link');
  });

  it('should call verifyEmail and set success on next', () => {
    const route = TestBed.inject(ActivatedRoute) as ActivatedRoute;
    (route as any).snapshot = { queryParams: { token: 'abc' } };
    authSpy.verifyEmail.and.returnValue(of({ message: 'ok' }));

    component.ngOnInit();

    expect(authSpy.verifyEmail).toHaveBeenCalledWith('abc');
    expect(component.isVerifying).toBeFalse();
    expect(component.verificationSuccess).toBeTrue();
  });

  it('should set errorMessage on verifyEmail error', () => {
    const route = TestBed.inject(ActivatedRoute) as ActivatedRoute;
    (route as any).snapshot = { queryParams: { token: 'bad' } };
    authSpy.verifyEmail.and.returnValue(throwError(() => 'Server error'));

    component.ngOnInit();

    expect(authSpy.verifyEmail).toHaveBeenCalledWith('bad');
    expect(component.isVerifying).toBeFalse();
    expect(component.verificationSuccess).toBeFalse();
    expect(component.errorMessage).toBe('Server error');
  });

  it('goToLogin should navigate to login', () => {
    component.goToLogin();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/login']);
  });
});
