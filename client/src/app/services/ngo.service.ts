// client/src/app/services/ngo.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

// Assuming your environment files are set up
// import { environment } from '../../environments/environment';

/**
 * The base URL for the NGO-related API endpoints.
 * NOTE: This is hardcoded for development and should typically use Angular environment variables.
 */
const API_URL = 'http://localhost:5000/api/ngo'; // ADJUST AS NEEDED

/**
 * @Injectable marks this class as an Angular Service, provided in the root injector.
 * It is responsible for all HTTP interactions related to NGO settings and profile management.
 */
@Injectable({
  providedIn: 'root',
})
export class NgoService {
  /**
   * Helper function to construct HTTP headers containing the Authorization token.
   * This specific implementation is designed for **file uploads (FormData)**,
   * where the 'Content-Type' header must be omitted so the browser/Angular
   * can automatically set it to 'multipart/form-data' with the correct boundary.
   *
   * @returns An object containing the HttpHeaders for the request options.
   */
  private getAuthHeaders() {
    const token = localStorage.getItem('token');

    // --- Check if token exists to prevent 'jwt malformed' on the backend ---
    if (!token) {
      console.error('No token found in localStorage. User may be logged out.');
      // Return headers without Authorization to let the backend handle the 401 Unauthorized error.
      return {
        headers: new HttpHeaders({}),
      };
    }

    // Constructs the Authorization header with the Bearer token.
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    return { headers: headers };
  }

  /**
   * Helper function to construct HTTP headers for requests sending **JSON data**.
   * It includes both the 'Authorization' token and the 'Content-Type: application/json' header.
   *
   * @returns An object containing the HttpHeaders for the request options.
   */
  private getJsonAuthHeaders() {
    const token = localStorage.getItem('token');

    // --- Check if token exists to prevent 'jwt malformed' on the backend ---
    if (!token) {
      console.error('No token found in localStorage. User may be logged out.');
      // If no token, still include Content-Type for the request body, but omit Authorization.
      return {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
        }),
      };
    }

    // Constructs headers for JSON data transmission.
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    };
  }

  /**
   * Initializes the service and injects the HttpClient for making HTTP requests.
   * @param http The Angular HttpClient instance.
   */
  constructor(private http: HttpClient) {}

  // --- API Methods for NGO Settings ---

  /**
   * Retrieves all settings and profile data for the current logged-in NGO in a single request.
   * @returns An Observable of the NGO settings data object.
   */
  getNgoSettings(): Observable<any> {
    return this.http.get(`${API_URL}/settings`, this.getJsonAuthHeaders());
  }

  // (i) Profile

  /**
   * Updates the core profile information (e.g., name, mission, description) of the NGO.
   * @param profileData The object containing the updated profile fields.
   * @returns An Observable of the server response, typically the updated profile data.
   */
  updateProfile(profileData: any): Observable<any> {
    return this.http.put(
      `${API_URL}/settings/profile`,
      profileData,
      this.getJsonAuthHeaders() // Requires JSON headers
    );
  }

  /**
   * Uploads a new logo image for the NGO.
   * @param file The logo file to upload.
   * @returns An Observable of the server response.
   */
  uploadLogo(file: File): Observable<any> {
    const formData = new FormData();
    // Appends the file to FormData with the key 'logo' as expected by the backend.
    formData.append('logo', file, file.name);
    return this.http.post(
      `${API_URL}/settings/logo`,
      formData,
      this.getAuthHeaders() // Uses headers that omit 'Content-Type' for file upload compatibility
    );
  }

  /**
   * Uploads a new banner image for the NGO profile page.
   * @param file The banner file to upload.
   * @returns An Observable of the server response.
   */
  uploadBanner(file: File): Observable<any> {
    const formData = new FormData();
    // Appends the file to FormData with the key 'banner' as expected by the backend.
    formData.append('banner', file, file.name);
    return this.http.post(
      `${API_URL}/settings/banner`,
      formData,
      this.getAuthHeaders() // Uses headers that omit 'Content-Type' for file upload compatibility
    );
  }

  // (ii) Team

  /**
   * Adds a new team member to the NGO's account.
   * @param memberData The full name, email, and role of the new team member.
   * @returns An Observable of the server response.
   */
  addTeamMember(memberData: {
    fullName: string;
    email: string;
    role: string;
  }): Observable<any> {
    return this.http.post(
      `${API_URL}/settings/team`,
      memberData,
      this.getJsonAuthHeaders()
    );
  }

  /**
   * Updates the details (full name, role, status) of an existing team member.
   * @param memberId The unique ID of the team member to update.
   * @param memberData The updated details for the team member.
   * @returns An Observable of the server response.
   */
  updateTeamMember(
    memberId: string,
    memberData: { fullName: string; role: string; status: string }
  ): Observable<any> {
    return this.http.put(
      `${API_URL}/settings/team/${memberId}`,
      memberData,
      this.getJsonAuthHeaders()
    );
  }

  /**
   * Removes a team member from the NGO's account.
   * @param memberId The unique ID of the team member to remove.
   * @returns An Observable of the server response, usually a confirmation of deletion.
   */
  removeTeamMember(memberId: string): Observable<any> {
    return this.http.delete(
      `${API_URL}/settings/team/${memberId}`,
      this.getJsonAuthHeaders()
    );
  }

  // (iii) Notifications

  /**
   * Updates the NGO's notification preferences (e.g., email or push notifications).
   * @param notificationData The object containing the new notification settings.
   * @returns An Observable of the server response.
   */
  updateNotifications(notificationData: any): Observable<any> {
    return this.http.put(
      `${API_URL}/settings/notifications`,
      notificationData,
      this.getJsonAuthHeaders()
    );
  }

  // (iv) Security

  /**
   * Changes the password for the current NGO user.
   * @param passwordData An object containing the current and new passwords.
   * @returns An Observable of the server response.
   */
  changePassword(passwordData: {
    currentPassword: string;
    newPassword: string;
  }): Observable<any> {
    return this.http.put(
      `${API_URL}/settings/password`,
      passwordData,
      this.getJsonAuthHeaders()
    );
  }

  /**
   * Toggles the state of two-factor authentication (2FA).
   * @param enable A boolean indicating whether to enable (true) or disable (false) 2FA.
   * @returns An Observable of the server response.
   */
  updateTwoFactor(enable: boolean): Observable<any> {
    return this.http.put(
      `${API_URL}/settings/2fa`,
      { enable }, // Sends the 'enable' boolean in the request body
      this.getJsonAuthHeaders()
    );
  }

  /**
   * Permanently deletes the NGO's account.
   * @returns An Observable of the server response, usually a confirmation of deletion.
   */
  deleteAccount(): Observable<any> {
    return this.http.delete(
      `${API_URL}/settings/account`,
      this.getJsonAuthHeaders()
    );
  }

  // --- API Methods for Messaging Integration ---

  /**
   * Gets a list of relevant volunteers for the NGO, typically those who have interacted
   * with or applied to the NGO's opportunities, for starting new conversations.
   *
   * NOTE: This API endpoint (`/messaging/volunteers`) must be created and implemented on the backend.
   *
   * @returns An Observable that emits an array of volunteer objects.
   */
  getVolunteersForMessaging(): Observable<any[]> {
    return this.http.get<any[]>(
      `${API_URL}/messaging/volunteers`,
      this.getJsonAuthHeaders()
    );
  }
}