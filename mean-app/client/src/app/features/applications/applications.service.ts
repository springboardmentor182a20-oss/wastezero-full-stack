import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Application {
  _id: string;
  opportunity_id: {
    _id: string;
    title: string;
    description: string;
    location: string;
    skills: string[];
    ngo_id: string;
  };
  volunteer_id: {
    _id: string;
    name: string;
    email: string;
    skills?: string[];
    bio?: string;
  };
  status: 'pending' | 'accepted' | 'rejected';
  applied_at: string;
  updated_at?: string;
}

export interface ApplicationResponse {
  success: boolean;
  message: string;
  data: Application | Application[];
}

@Injectable({
  providedIn: 'root'
})
export class ApplicationsService {
  private apiUrl = `${environment.apiUrl}/applications`;

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  // Create new application (Volunteer only)
  createApplication(opportunityId: string): Observable<ApplicationResponse> {
    return this.http.post<ApplicationResponse>(
      this.apiUrl,
      { opportunity_id: opportunityId },
      { headers: this.getAuthHeaders() }
    );
  }

  // Get applications by volunteer ID
  getApplicationsByVolunteer(volunteerId: string): Observable<ApplicationResponse> {
    return this.http.get<ApplicationResponse>(
      `${this.apiUrl}/volunteer/${volunteerId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  // Get applications by opportunity ID (NGO only)
  getApplicationsByOpportunity(opportunityId: string): Observable<ApplicationResponse> {
    return this.http.get<ApplicationResponse>(
      `${this.apiUrl}/opportunity/${opportunityId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  // Update application status (NGO only)
  updateApplicationStatus(applicationId: string, status: 'pending' | 'accepted' | 'rejected'): Observable<ApplicationResponse> {
    return this.http.put<ApplicationResponse>(
      `${this.apiUrl}/${applicationId}/status`,
      { status },
      { headers: this.getAuthHeaders() }
    );
  }

  // Get application by ID
  getApplicationById(applicationId: string): Observable<ApplicationResponse> {
    return this.http.get<ApplicationResponse>(
      `${this.apiUrl}/${applicationId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  // Get all applications for NGO's opportunities
  getAllApplicationsForNGO(ngoId: string): Observable<ApplicationResponse> {
    return this.http.get<ApplicationResponse>(
      `${environment.apiUrl}/dashboard/ngo/${ngoId}`,
      { headers: this.getAuthHeaders() }
    );
  }
}
