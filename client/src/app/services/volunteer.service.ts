// client/src/app/services/volunteer.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// --- SERVICE INTERFACES ---

/**
 * Defines the structure for a volunteer's detailed settings configuration,
 * covering UI preferences, notification channels, and privacy controls.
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

/**
 * Defines the editable, non-core personal information fields for a volunteer's profile.
 */
export interface VolunteerProfileData {
  profilePictureUrl?: string;
  phone?: string;
  location?: string;
  skills?: string[];
  interests?: string[];
  dateOfBirth?: string; // Stored/transported as a string (e.g., ISO 8601)
  bio?: string;
}

/**
 * Defines the volunteer's engagement preferences, typically used for matching.
 */
export interface VolunteerPreferences {
  availability?: string;
  preferredCommitmentLevel?: string;
  maximumTravelDistance?: string;
}

/**
 * Defines the complete volunteer profile, combining core user identity with
 * editable profile and preference details.
 */
export interface FullVolunteerProfile {
  firstName: string;
  lastName: string;
  email: string;
  _id: string; // ✅ This field is crucial and must be present for service lookups
  profile: VolunteerProfileData;
  preferences: VolunteerPreferences;
}

// --- Dashboard Interfaces ---

/**
 * Defines the structure for an active project the volunteer is currently working on.
 */
export interface ActiveProject {
  opportunityId: string;
  title: string;
  ngoName: string;
  ngoType: string;
  hoursGoal: number;
  hoursCompleted: number;
  progress: number; // calculated percentage
  nextSessionDate?: Date | string; // Expected to be a Date object on the frontend after parsing
}

/**
 * Defines the aggregate summary data displayed on the volunteer's dashboard.
 */
export interface DashboardSummary {
  activeProjects: number;
  totalHoursContributed: number;
  applicationsPending: number;
  applicationsApproved: number;
  activeProjectList: ActiveProject[];
}
// -----------------------

/**
 * @Injectable marks this class as an Angular Service, provided in the root injector.
 * This service handles all HTTP requests related to a volunteer's profile, settings,
 * and dashboard data.
 */
@Injectable({
  providedIn: 'root',
})
export class VolunteerService {
  /**
   * The base URL for the volunteer API endpoints.
   * NOTE: This is hardcoded and may need adjustment based on the environment/proxy setup.
   */
  private apiUrl = 'http://localhost:5000/api/volunteer'; // Adjust if your URL is different

  /**
   * Initializes the service and injects the HttpClient for making HTTP requests.
   * @param http The Angular HttpClient instance.
   */
  constructor(private http: HttpClient) {}

  /**
   * Retrieves the full set of volunteer settings (appearance, notifications, privacy, language).
   * @returns An Observable that emits the VolunteerSettings object.
   */
  getSettings(): Observable<VolunteerSettings> {
    return this.http.get<VolunteerSettings>(`${this.apiUrl}/settings`);
  }

  /**
   * Updates a subset of the volunteer settings.
   * @param settings A partial object containing the settings fields to update.
   * @returns An Observable that emits the updated VolunteerSettings object.
   */
  updateSettings(settings: Partial<VolunteerSettings>): Observable<VolunteerSettings> {
    return this.http.put<VolunteerSettings>(`${this.apiUrl}/settings`, {
      settings,
    });
  }

  // --- Profile Management Methods ---

  /**
   * Retrieves the full profile data for the currently logged-in volunteer.
   * This includes core identity, profile details, and preferences.
   * @returns An Observable that emits the FullVolunteerProfile object.
   */
  getProfile(): Observable<FullVolunteerProfile> {
    return this.http.get<FullVolunteerProfile>(`${this.apiUrl}/profile`);
  }

  /**
   * Updates the volunteer's profile information (including optional profile picture upload).
   * This uses a PUT request and expects FormData because it might contain a file upload.
   *
   * @param formData The FormData object containing profile info (and potentially a file).
   * @returns An Observable that emits the updated FullVolunteerProfile object.
   */
  updateProfile(formData: FormData): Observable<FullVolunteerProfile> {
    return this.http.put<FullVolunteerProfile>(
      `${this.apiUrl}/profile/info`,
      formData
    );
  }

  /**
   * Updates the volunteer's preferences, such as availability and commitment level.
   * @param preferences The VolunteerPreferences object containing the fields to update.
   * @returns An Observable that emits the updated VolunteerPreferences object.
   */
  updatePreferences(preferences: VolunteerPreferences): Observable<VolunteerPreferences> {
    return this.http.put<VolunteerPreferences>(
      `${this.apiUrl}/profile/preferences`,
      preferences
    );
  }

  /**
   * Retrieves a single volunteer's profile data by their unique ID.
   * This method is useful for NGO dashboards or deep-linking to user profiles, particularly for chat/messaging.
   *
   * @param id The unique ID of the volunteer to retrieve.
   * @returns An Observable that emits the FullVolunteerProfile object.
   */
  getVolunteerById(id: string): Observable<FullVolunteerProfile> {
    // NOTE: This assumes the backend has an endpoint /api/volunteer/profile/:id
    return this.http.get<FullVolunteerProfile>(`${this.apiUrl}/profile/${id}`);
  }

  // --- Dashboard Methods ---

  /**
   * Retrieves the summary statistics and list of active projects for the volunteer dashboard.
   * @returns An Observable that emits the DashboardSummary object.
   */
  getDashboardOverview(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.apiUrl}/dashboard/overview`);
  }
}