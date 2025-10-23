import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  user: any = null;
  
  constructor(
    private router: Router,
    private authService: AuthService
  ) {}
  
  ngOnInit() {
    // Check if user is logged in
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    
    // Get user data from the service
    this.user = this.authService.getCurrentUser();
    
    // If no user data locally, try to fetch from server
    if (!this.user) {
      this.authService.getProfile().subscribe({
        next: (response: any) => {
          if (response.success) {
            this.user = response.data.user;
          } else {
            this.logout();
          }
        },
        error: (error) => {
          console.error('Failed to get user profile:', error);
          this.logout();
        }
      });
    }
  }
  
  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
