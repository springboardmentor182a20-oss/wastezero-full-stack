import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface NgoDashboardData {
  volunteers: number;
  applications: {
    totalReceived: number;
    acceptedCount: number;
    pendingCount: number;
  };
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private base = '/api/dashboard';
  constructor(private http: HttpClient) {}

  getNgoDashboard(): Observable<any> {
    return this.http.get(`${this.base}/ngo`);
  }

  // Future: getVolunteerDashboard() etc.
}
