import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Opportunity {
  _id: string;
  ngo_id: {
    _id: string;
    organizationName: string;
    organizationDescription?: string;
  };
  title: string;
  description: string;
  required_skills: string[];
  duration: string;
  location: string;
  status: 'open' | 'closed';
  createdAt: string;
  updatedAt?: string;
}

export interface OpportunityResponse {
  success: boolean;
  message: string;
  data: Opportunity | Opportunity[];
}

@Injectable({
  providedIn: 'root'
})
export class OpportunitiesService {
  private apiUrl = `${environment.apiUrl}/opportunities`;

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  // Get all open opportunities
  getAllOpportunities(): Observable<OpportunityResponse> {
    return this.http.get<OpportunityResponse>(
      this.apiUrl,
      { headers: this.getAuthHeaders() }
    );
  }

  // Get opportunity by ID
  getOpportunityById(opportunityId: string): Observable<OpportunityResponse> {
    return this.http.get<OpportunityResponse>(
      `${this.apiUrl}/${opportunityId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  // Apply to an opportunity (creates an application)
  applyToOpportunity(opportunityId: string): Observable<any> {
    return this.http.post<any>(
      `${environment.apiUrl}/applications`,
      { opportunity_id: opportunityId },
      { headers: this.getAuthHeaders() }
    );
  }

  // Get opportunities by NGO ID (for NGO dashboard)
  getOpportunitiesByNGO(ngoId: string): Observable<OpportunityResponse> {
    return this.http.get<OpportunityResponse>(
      `${this.apiUrl}/ngo/${ngoId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  // Create opportunity (NGO only)
  createOpportunity(data: {
    title: string;
    description: string;
    location: string;
    duration: string;
    required_skills: string[];
    status: 'open' | 'closed';
    ngo_id: string;
  }): Observable<OpportunityResponse> {
    return this.http.post<OpportunityResponse>(
      this.apiUrl,
      data,
      { headers: this.getAuthHeaders() }
    );
  }

  // Update opportunity (NGO only)
  updateOpportunity(opportunityId: string, data: Partial<Opportunity>): Observable<OpportunityResponse> {
    return this.http.put<OpportunityResponse>(
      `${this.apiUrl}/${opportunityId}`,
      data,
      { headers: this.getAuthHeaders() }
    );
  }

  // Delete opportunity (NGO only)
  deleteOpportunity(opportunityId: string): Observable<OpportunityResponse> {
    return this.http.delete<OpportunityResponse>(
      `${this.apiUrl}/${opportunityId}`,
      { headers: this.getAuthHeaders() }
    );
  }
}
