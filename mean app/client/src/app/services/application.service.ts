import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Application {
  id?: string;
  _id?: string;
  volunteer_name: string;
  opportunity_title: string;
  applied_date?: string;
  message?: string;
  skills?: string[];
  status?: string; // 'Pending' | 'Accepted' | 'Rejected'
}

@Injectable({ providedIn: 'root' })
export class ApplicationsService {
  private base = '/api/applications';

  constructor(private http: HttpClient) {}

  getApplications(): Observable<Application[]> {
    return this.http.get<Application[]>(this.base);
  }

  getApplicationById(id: string): Observable<Application> {
    return this.http.get<Application>(`${this.base}/${id}`);
  }

  acceptApplication(id: string): Observable<any> {
    return this.http.patch(`${this.base}/${id}/accept`, {});
  }

  rejectApplication(id: string): Observable<any> {
    return this.http.patch(`${this.base}/${id}/reject`, {});
  }
}
