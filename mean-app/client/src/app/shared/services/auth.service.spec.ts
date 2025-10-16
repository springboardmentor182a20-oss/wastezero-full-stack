import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService, RegisterRequest } from './auth.service';

describe('AuthService (shared)', () => {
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
    localStorage.clear();
  });

  it('should register successfully', () => {
    const req: RegisterRequest = { name: 'A', email: 'a@b.com', password: 'p', role: 'user' };
    const mockResp = { message: 'Registered' };

    service.register(req).subscribe(resp => {
      expect(resp).toEqual(mockResp);
    });

    const r = httpMock.expectOne(`${service['apiUrl']}/register`);
    expect(r.request.method).toBe('POST');
    r.flush(mockResp);
  });

  it('should login and handle error with needsVerification', () => {
    const credentials = { email: 'a@b.com', password: 'p' };
    const mockError = { status: 400, statusText: 'Bad Request', error: { needsVerification: true } };

    service.login(credentials).subscribe({
      next: () => fail('should have errored'),
      error: (err) => {
        expect(err.error).toBeTruthy();
        expect(err.error.needsVerification).toBeTrue();
      }
    });

    const r = httpMock.expectOne(`${service['apiUrl']}/login`);
    expect(r.request.method).toBe('POST');
    r.flush(mockError.error, { status: mockError.status, statusText: mockError.statusText });
  });

  it('should verifyEmail successfully', () => {
    const token = 'abc';
    const mockResp = { message: 'Verified' };

    service.verifyEmail(token).subscribe(resp => {
      expect(resp).toEqual(mockResp);
    });

    const r = httpMock.expectOne(`${service['apiUrl']}/verify-email?token=${token}`);
    expect(r.request.method).toBe('GET');
    r.flush(mockResp);
  });

  it('handleError should return user-friendly message on server error', () => {
    const token = 'err';
    service.verifyEmail(token).subscribe({
      next: () => fail('should have errored'),
      error: (err) => {
        expect(typeof err).toBe('string');
        expect(err.length).toBeGreaterThan(0);
      }
    });

    const r = httpMock.expectOne(`${service['apiUrl']}/verify-email?token=${token}`);
    r.flush({ message: 'Something went wrong' }, { status: 500, statusText: 'Server Error' });
  });
});
