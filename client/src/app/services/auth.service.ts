import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

/* ---------- Interfaces ---------- */
interface LoginRequest {
  email: string;
  password: string;
  token: string;
}
interface LoginResponse {
  token: string;
  user?: any;
}
export interface VolunteerSignupRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  role: 'volunteer';
  agree: boolean;
}
export interface NgoSignupRequest {
  ngoName: string;
  email: string;
  darpanId: string;
  state: string;
  district: string;
  ngoType: string;
  sector: string;
  password: string;
  role: 'ngo';
  agree: boolean;
}
export interface VolunteerProfile {
  _id: string;
  firstName: string; 
  lastName: string; 
  email: string;
  username: string;
  name: string; 
}

/**
 * Generic interface for API messages (e.g., success messages, confirmation details).
 */
export interface ApiMessage {
  message: string;
  email?: string;
}
export interface VolunteerSettings {
  appearance: {
    darkMode: boolean;
    compactMode: boolean;
    displaySize: 'small' | 'medium' | 'large';
  };
  notifications: {
    channels: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
    preferences: {
      applicationUpdates: boolean;
      newOpportunities: boolean;
      weeklyDigest: boolean;
    };
  };
  privacy: {
    profileVisibility: 'public' | 'organizations' | 'private';
    showEmail: boolean;
    showPhone: boolean;
    allowMessages: boolean;
  };
  language: {
    language: string;
    timezone: string;
    dateFormat: string;
  };
}

/**
 * Service responsible for handling all authentication-related API calls
 * (login, signup, profile, settings, password management).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  // Inject the HttpClient service
  private http = inject(HttpClient);
  // Base URL for the authentication API endpoints
  private apiUrl = '/api/auth';

  /* ---------- Login (Updated) ---------- */
  /**
   * Sends login credentials to the backend and stores the JWT token on success.
   */
  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, data).pipe(
      // Use tap to side-effectfully store the token after a successful login response
      tap((response) => {
        if (response && response.token) {
          localStorage.setItem('token', response.token);
        }
      })
    );
  }

  /* ---------- Logout Method ---------- */
  logout(): void {
    localStorage.removeItem('token');
  }

  /* ---------- Helper Methods ---------- */
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /* ---------- Signup and Verification ---------- */
  signupVolunteer(data: VolunteerSignupRequest): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiUrl}/signup-volunteer`, data);
  }

  signupNgo(data: NgoSignupRequest): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiUrl}/signup-ngo`, data);
  }

  verifyCode(email: string, code: string): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiUrl}/verify-code`, { email, code });
  }

  resendCode(email: string): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiUrl}/resend-code`, { email });
  }

  /* ---------- Forgot/Reset Password Methods (Updated) ---------- */
  /**
   * Initiates the password reset process.
   */
  forgotPassword(email: string): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiUrl}/forgot-password`, {
      email,
    });
  }

  /**
   * Finalizes the password reset process using the secure token from the email link.
   * This is the method the ResetPasswordComponent calls.
   */
  resetPassword(token: string, newPassword: string): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiUrl}/reset-password`, {
      token,
      newPassword,
    });
  }

  /* ---------- Profile and Settings ---------- */
  getVolunteerProfile(): Observable<VolunteerProfile> {
    return this.http.get<VolunteerProfile>(`${this.apiUrl}/me`);
  }

  getNgoProfile(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/me`);
  }

  getSettings(): Observable<VolunteerSettings> {
    return this.http.get<VolunteerSettings>(`${this.apiUrl}/settings`);
  }

  updateSettings(
    settings: Partial<VolunteerSettings>
  ): Observable<VolunteerSettings> {
    return this.http.put<VolunteerSettings>(`${this.apiUrl}/settings`, {
      settings,
    });
  }

  /* ---------- Account Management ---------- */
  changePassword(passwords: {
    currentPassword: string;
    newPassword: string;
  }): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(
      `${this.apiUrl}/change-password`,
      passwords
    );
  }

  deleteAccount(): Observable<ApiMessage> {
    return this.http.delete<ApiMessage>(`${this.apiUrl}/delete-account`);
  }
}
