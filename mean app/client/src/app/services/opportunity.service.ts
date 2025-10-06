import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Opportunity {
  id?: string;
  _id?: string;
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
  base = '/api/opportunities';
  constructor(private http: HttpClient) {}

  list(): Observable<any> {
    return this.http.get(this.base);
  }

  get(id: string): Observable<any> {
    return this.http.get(`${this.base}/${id}`);
  }

  create(payload: Opportunity): Observable<any> {
    return this.http.post(this.base, payload);
  }

  update(id: string, payload: Partial<Opportunity>): Observable<any> {
    return this.http.put(`${this.base}/${id}`, payload);
  }
}
