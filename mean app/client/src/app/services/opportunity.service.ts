import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Opportunity {
  _id?: string;
  // compatibility: templates sometimes use `id` instead of `_id`
  id?: string;
  title: string;
  description?: string;
  tags?: string[];
  location?: string;
  duration?: string;
  status?: string;
  createdBy?: string;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class OpportunityService {
  base = 'http://localhost:5000/api/opportunities';
  constructor(private http: HttpClient) {}

  list(): Observable<any> {
    return this.http.get(this.base);
  }

  get(id: string): Observable<any> {
    return this.http.get(`${this.base}/${id}`);
  }

  create(payload: Opportunity): Observable<any> {
    const headers = { 'Content-Type': 'application/json' };
    return this.http.post(this.base, payload, { headers });
  }

  update(id: string, payload: any): Observable<any> {
    return this.http.put(`${this.base}/${id}`, payload);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.base}/${id}`);
  }
}
