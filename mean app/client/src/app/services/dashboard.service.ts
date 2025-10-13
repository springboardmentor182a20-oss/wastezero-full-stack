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
  // Use backend origin in development to avoid dev-server returning HTML for /api requests
  base = environment.production ? '/api/dashboard' : 'http://localhost:5000/api/dashboard';

  constructor(private http: HttpClient) {}

  getNgoDashboard(): Observable<any> {
    return this.http.get(`${this.base}/ngo`);
  }
}
