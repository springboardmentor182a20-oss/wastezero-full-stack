// client/src/app/services/application.service.ts

/**
 * @fileoverview ApplicationService provides methods for managing volunteer applications
 * and related operations (applying, status updates, statistics, saving opportunities)
 * for both NGO and Volunteer users.
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// --- Application and Volunteer Data Models ---
// Model used for NGO view (contains more volunteer details)
import { VolunteerApplication } from '../dashboards/ngo-dashboard/components/volunteers/application.model';
// Model used for Volunteer view (contains application status and brief details)
import { MyApplication } from '../dashboards/volunteer-dashboard/components/my-applications/my-application.model';

/**
 * Interface defining the structure for the NGO dashboard statistics summary.
 */
interface DashboardStats {
  pendingApplications: number;
  interviewApplications: number;
  activeVolunteers: number;
  pastVolunteers: number;
}

/**
 * Interface defining the payload for scheduling an interview.
 */
interface InterviewData {
  date: string;
  time: string;
  type: string;
  notes: string;
}

/**
 * Interface defining the payload for updating general application details.
 */
interface ApplicationDetails {
  rating: string | null;
  feedback: string;
  hours: number | null;
}

/**
 * Interface defining the payload for a volunteer marking a project as complete.
 */
interface CompletionData {
  feedback: string;
  learningHours: number | null;
}

@Injectable({
  providedIn: 'root',
})
export class ApplicationService {
  /**
   * Base URL for the API endpoints. Uses Angular's proxy configuration.
   */
  private readonly apiUrl: string = '/api';

  /**
   * Initializes the service with the Angular HttpClient.
   * @param http The HttpClient for making API requests.
   */
  constructor(private http: HttpClient) {}

  // =========================================================================
  //                           NGO-SPECIFIC METHODS
  // =========================================================================

  /**
   * (For NGO) Retrieves key statistics for the NGO dashboard.
   * @returns An Observable of type DashboardStats.
   */
  public getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/applications/ngo/stats`);
  }

  /**
   * (For NGO) Fetches all volunteer applications submitted to the logged-in NGO.
   * @returns An Observable array of VolunteerApplication objects.
   */
  public getNgoApplications(): Observable<VolunteerApplication[]> {
    return this.http.get<VolunteerApplication[]>(`${this.apiUrl}/applications/ngo`);
  }

  /**
   * (For NGO) Updates the status of a specific volunteer application.
   * @param applicationId The ID of the application to update.
   * @param status The new status ('pending', 'approved', 'rejected', 'completed').
   * @returns An Observable of the API response (typically a confirmation).
   */
  public updateApplicationStatus(
    applicationId: string,
    status: 'pending' | 'approved' | 'rejected' | 'completed'
  ): Observable<any> {
    const body = { status };
    return this.http.patch<any>(`${this.apiUrl}/applications/${applicationId}/status`, body);
  }

  /**
   * (For NGO) Schedules an interview for a volunteer application.
   * @param applicationId The ID of the application.
   * @param interviewData The date, time, type, and notes for the interview.
   * @returns An Observable containing the updated VolunteerApplication object.
   */
  public scheduleInterview(
    applicationId: string,
    interviewData: InterviewData
  ): Observable<{ application: VolunteerApplication }> {
    return this.http.patch<{ application: VolunteerApplication }>(
      `${this.apiUrl}/applications/${applicationId}/interview`,
      interviewData
    );
  }

  /**
   * (For NGO) Updates details for an application (e.g., final review, feedback, hours logged).
   * @param applicationId The ID of the application.
   * @param details The rating, feedback, and hours to update.
   * @returns An Observable of the API response.
   */
  public updateApplicationDetails(
    applicationId: string,
    details: ApplicationDetails
  ): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/applications/${applicationId}/details`, details);
  }

  // =========================================================================
  //                         VOLUNTEER-SPECIFIC METHODS
  // =========================================================================

  /**
   * (For Volunteer) Submits an application to a specific opportunity.
   * @param opportunityId The ID of the opportunity to apply for.
   * @param motivation A string containing the volunteer's motivational message.
   * @returns An Observable of the API response (typically the created application).
   */
  public applyToOpportunity(opportunityId: string, motivation: string): Observable<any> {
    const body = { motivation };
    return this.http.post<any>(`${this.apiUrl}/opportunities/${opportunityId}/apply`, body);
  }

  /**
   * (For Volunteer) Fetches all applications submitted by the logged-in volunteer.
   * @returns An Observable array of MyApplication objects.
   */
  public getVolunteerApplications(): Observable<MyApplication[]> {
    return this.http.get<MyApplication[]>(`${this.apiUrl}/applications/volunteer`);
  }

  /**
   * (For Volunteer) Retrieves the IDs of all opportunities the volunteer has applied to.
   * @returns An Observable array of opportunity IDs (strings).
   */
  public getVolunteerApplicationIds(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/applications/volunteer/ids`);
  }

  /**
   * (For Volunteer) Withdraws a submitted application.
   * @param appId The ID of the application to withdraw.
   * @returns An Observable containing a success message.
   */
  public withdrawApplication(appId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/applications/${appId}`);
  }

  /**
   * (For Volunteer) Marks an active project as complete and submits final feedback/hours.
   * @param appId The ID of the application corresponding to the project.
   * @param data Final feedback and recorded learning hours.
   * @returns An Observable containing the updated MyApplication object.
   */
  public markProjectAsComplete(
    appId: string,
    data: CompletionData
  ): Observable<MyApplication> {
    return this.http.patch<MyApplication>(
      `${this.apiUrl}/applications/volunteer/${appId}/complete`,
      data
    );
  }

  // =========================================================================
  //                   VOLUNTEER SAVED OPPORTUNITIES (AUTH ROUTES)
  // =========================================================================

  /**
   * (For Volunteer) Retrieves the IDs of all opportunities the volunteer has saved.
   * @returns An Observable array of opportunity IDs (strings).
   */
  public getSavedOpportunityIds(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/auth/saved-ids`);
  }

  /**
   * (For Volunteer) Saves a specific opportunity to the volunteer's list.
   * @param oppId The ID of the opportunity to save.
   * @returns An Observable of the API response.
   */
  public saveOpportunity(oppId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/save/${oppId}`, {});
  }

  /**
   * (For Volunteer) Removes a saved opportunity from the volunteer's list.
   * @param oppId The ID of the opportunity to unsave.
   * @returns An Observable of the API response.
   */
  public unsaveOpportunity(oppId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/auth/save/${oppId}`);
  }
}