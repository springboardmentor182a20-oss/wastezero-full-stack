
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { HttpErrorResponse } from '@angular/common/http';

describe('AuthService (backend API calls)', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  // -------------------------
  // Test Case 1: Login Success
  // -------------------------
  it('should call /api/auth/login and return token', () => {
    const creds = { email: 'test@example.com', password: '123456' };
    const mockResponse = { token: 'jwt-12345' };

    service.login(creds).subscribe(res => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(creds);

    req.flush(mockResponse);
  });

  // -------------------------
  // Test Case 2: Register Conflict (409)
  // -------------------------
  it('should call /api/auth/register and handle 409 Conflict error', () => {
    const newUser = { name: 'User', email: 'taken@example.com', password: '123456' };
    const mockError = { message: 'Email already exists' };

    service.register(newUser).subscribe({
      next: () => fail('expected an error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(409);
        expect(err.error).toEqual(mockError);
      }
    });

    const req = httpMock.expectOne('/api/auth/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newUser);

    req.flush(mockError, { status: 409, statusText: 'Conflict' });
  });
});
