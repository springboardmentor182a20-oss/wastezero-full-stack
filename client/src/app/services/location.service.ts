import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * @Injectable is a decorator that marks a class as available to be provided and injected
 * as a dependency. It is provided at the root level, meaning a single instance is
 * shared across the entire application (singleton).
 */
@Injectable({ providedIn: 'root' })
export class LocationService {
  // HttpClient is injected to perform HTTP requests.
  constructor(private http: HttpClient) {}

  /**
   * Fetches the list of states and their corresponding districts from a local JSON file.
   *
   * @returns An Observable that emits a Record object where keys are state names (strings)
   * and values are an array of district names (strings[]).
   */
  getStatesAndDistricts(): Observable<Record<string, string[]>> {
    // The path to the JSON file is maintained as requested.
    return this.http.get<Record<string, string[]>>('/assets/states-districts.json');
  }
}