import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

/* ---------- Interfaces ---------- */
/**
 * Interface for the login request payload.
 */
interface LoginRequest {
  email: string;
  password: string;
  token: string;
}

/**
 * Interface for the login response, including the JWT token and optional user data.
 */
interface LoginResponse {
  token: string;
  user?: any;
}

/**
 * Interface for the volunteer signup request payload.
 */
export interface VolunteerSignupRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  role: 'volunteer';
  agree: boolean;
}

/**
 * Interface for the NGO signup request payload.
 */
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

/**
 * Interface for the logged-in volunteer's profile data.
 */
export interface VolunteerProfile {
  _id: string;
  firstName: string; // <-- Changed from 'name'
  lastName: string; // <-- Added
  email: string;
  username: string;
  name: string; // This is the combined name
  // Add any other fields your backend sends for the profile
}

/**
 * Generic interface for API messages (e.g., success messages, confirmation details).
 */
interface ApiMessage {
  message: string;
  email?: string;
}

/**
 * Interface defining the structure for volunteer user settings.
 */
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
// --- END NEW INTERFACE ---

/**
 * Service responsible for handling all authentication-related API calls
 * (login, signup, profile, settings, password management).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  // Inject the HttpClient service
  private http = inject(HttpClient);
  // Base URL for the authentication API endpoints
  private apiUrl = 'http://localhost:5000/api/auth';

  /* ---------- Login (Updated) ---------- */
  /**
   * Sends login credentials to the backend and stores the JWT token on success.
   * @param data The login request object (email, password, token).
   * @returns An Observable of the LoginResponse.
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
  /**
   * Clears the JWT token from local storage, effectively logging the user out.
   */
  logout(): void {
    localStorage.removeItem('token');
  }

  /* ---------- Helper Methods ---------- */
  /**
   * Checks if a user is currently logged in by verifying the presence of the token.
   * @returns True if a token exists, false otherwise.
   */
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  /**
   * Retrieves the stored JWT token from local storage.
   * @returns The token string or null if not present.
   */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /* ---------- Volunteer signup ---------- */
  /**
   * Registers a new volunteer user.
   * @param data The volunteer signup request payload.
   * @returns An Observable of the ApiMessage response.
   */
  signupVolunteer(data: VolunteerSignupRequest): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiUrl}/signup-volunteer`, data);
  }

  /* ---------- NGO signup ---------- */
  /**
   * Registers a new NGO user.
   * @param data The NGO signup request payload.
   * @returns An Observable of the ApiMessage response.
   */
  signupNgo(data: NgoSignupRequest): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiUrl}/signup-ngo`, data);
  }

  /* ---------- Verify 6-digit code ---------- */
  /**
   * Sends the 6-digit verification code for email confirmation.
   * @param email The user's email address.
   * @param code The 6-digit verification code.
   * @returns An Observable of the ApiMessage response.
   */
  verifyCode(email: string, code: string): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiUrl}/verify-code`, {
      email,
      code,
    });
  }

  /* ---------- Resend 6-digit code ---------- */
  /**
   * Requests the backend to resend the 6-digit verification code.
   * @param email The user's email address.
   * @returns An Observable of the ApiMessage response.
   */
  resendCode(email: string): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiUrl}/resend-code`, { email });
  }

  /* ---------- Get Volunteer Profile Method ---------- */
  /**
   * Retrieves the profile data for the logged-in volunteer.
   * Uses the /me endpoint, relying on the authorization header/token.
   * @returns An Observable of the VolunteerProfile.
   */
  getVolunteerProfile(): Observable<VolunteerProfile> {
    // This /me endpoint seems more correct for the top bar
    return this.http.get<VolunteerProfile>(`${this.apiUrl}/me`);
  }

  /**
   * Gets the Profile for the logged-in NGO.
   * @returns An Observable of the NGO profile data (type 'any' here, but can be specialized).
   */
  getNgoProfile(): Observable<any> {
    // This assumes the SAME /me endpoint is used for both
    // volunteers and NGOs, and the backend returns the
    // correct profile based on the auth token.
    return this.http.get<any>(`${this.apiUrl}/me`);
  }

  /**
   * Gets the settings for the logged-in volunteer.
   * @returns An Observable of the VolunteerSettings object.
   */
  getSettings(): Observable<VolunteerSettings> {
    return this.http.get<VolunteerSettings>(`${this.apiUrl}/settings`);
  }

  /**
   * Updates the settings for the logged-in volunteer.
   * @param settings A partial settings object containing only the fields to be updated.
   * @returns An Observable of the updated VolunteerSettings.
   */
  updateSettings(
    settings: Partial<VolunteerSettings>
  ): Observable<VolunteerSettings> {
    return this.http.put<VolunteerSettings>(`${this.apiUrl}/settings`, {
      settings,
    });
  }

  /**
   * Changes the password for the logged-in user.
   * @param passwords Object containing the current and new passwords.
   * @returns An Observable of the ApiMessage response.
   */
  changePassword(passwords: {
    currentPassword: string;
    newPassword: string;
  }): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(
      `${this.apiUrl}/change-password`,
      passwords
    );
  }

  /**
   * Deletes the account of the logged-in user.
   * @returns An Observable of the ApiMessage response.
   */
  deleteAccount(): Observable<ApiMessage> {
    return this.http.delete<ApiMessage>(`${this.apiUrl}/delete-account`);
  }
}
