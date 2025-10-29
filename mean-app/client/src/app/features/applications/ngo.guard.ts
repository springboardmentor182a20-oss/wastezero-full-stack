import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NgoGuard implements CanActivate {
  
  constructor(private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    
    const user = localStorage.getItem('currentUser');
    
    // Check if user is logged in
    if (!user) {
      alert('Please login to access this page');
      return this.router.createUrlTree(['/auth/login']);
    }

    try {
      const userData = JSON.parse(user);
      
      // Check if user is NGO
      if (userData.role === 'ngo') {
        return true; // Allow access
      } else {
        alert('Access Denied: Only NGOs can manage applications.\nVolunteers can view their status in the Dashboard.');
        return this.router.createUrlTree(['/dashboard']);
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
      return this.router.createUrlTree(['/auth/login']);
    }
  }
}
