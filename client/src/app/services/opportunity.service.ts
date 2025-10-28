// src/app/services/opportunity.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
// ✅ UPDATED: The path to the model from your previous file
import { Opportunity } from '../dashboards/ngo-dashboard/components/opportunities/opportunity.model';

/**
 * @Injectable marks this class as an Angular Service, provided in the root injector.
 * This service handles all HTTP requests related to managing volunteer opportunities,
 * including creation, retrieval, updating, and soft-deletion.
 */
@Injectable({
  providedIn: 'root'
})
export class OpportunityService {
  /**
   * The base URL for the opportunities API endpoint.
   * This path ('/api/opportunities') assumes it is routed via a proxy configuration (e.g., proxy.conf.json)
   * to the backend server.
   */
  private apiUrl = '/api/opportunities'; // API base URL from proxy

  /**
   * Initializes the service and injects the HttpClient for making HTTP requests.
   * @param http The Angular HttpClient instance.
   */
  constructor(private http: HttpClient) { }

  /**
   * Fetches a list of opportunities from the backend.
   * The results returned are context-dependent:
   * - For a logged-in NGO, it returns only their non-deleted opportunities.
   * - For a logged-in Volunteer, it returns all active opportunities available for application.
   *
   * @returns An Observable that emits an array of active Opportunity objects.
   */
  getOpportunities(): Observable<Opportunity[]> {
    return this.http.get<Opportunity[]>(this.apiUrl);
  }

  /**
   * ✅ NEW: Fetches soft-deleted opportunities specifically for the logged-in NGO.
   * These opportunities are in a recoverable state, often shown in a 'Trash' or 'Archived' section.
   *
   * @returns An Observable that emits an array of soft-deleted Opportunity objects.
   */
  getDeletedOpportunities(): Observable<Opportunity[]> {
    return this.http.get<Opportunity[]>(`${this.apiUrl}/deleted`);
  }

  /**
   * Creates a new volunteer opportunity. This operation is restricted to NGO users.
   *
   * @param opportunityData The complete data object for the new opportunity.
   * @returns An Observable that emits the newly created Opportunity object (with its generated ID).
   */
  createOpportunity(opportunityData: any): Observable<Opportunity> {
    return this.http.post<Opportunity>(this.apiUrl, opportunityData);
  }

  /**
   * Updates an existing opportunity using a PATCH request.
   * This method supports updating partial data (e.g., editing form fields)
   * or performing state changes (e.g., toggling 'active' status).
   *
   * @param id The unique ID of the opportunity to update.
   * @param updates A partial object (`Partial<Opportunity>`) containing the fields and values to modify.
   * @returns An Observable that emits the updated Opportunity object.
   */
  updateOpportunity(id: string, updates: Partial<Opportunity>): Observable<Opportunity> {
    return this.http.patch<Opportunity>(`${this.apiUrl}/${id}`, updates);
  }

  /**
   * ✅ NEW: Recovers a soft-deleted opportunity, changing its status back to active or draft.
   * This is typically done via a specific PATCH endpoint.
   *
   * @param id The unique ID of the opportunity to recover.
   * @returns An Observable that emits the recovered Opportunity object.
   */
  recoverOpportunity(id: string): Observable<Opportunity> {
    // The request body is empty ({}) as the operation is implied by the '/recover' endpoint.
    return this.http.patch<Opportunity>(`${this.apiUrl}/${id}/recover`, {});
  }

  /**
   * ✅ UPDATED: Performs a SOFT delete operation on an opportunity.
   * This marks the opportunity as deleted but keeps the record in the database for potential recovery.
   *
   * @param id The unique ID of the opportunity to soft-delete.
   * @returns An Observable that emits a success message object.
   */
  deleteOpportunity(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}