import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { VolunteerComponent } from './volunteer/volunteer.component';
import { NgoDashboardComponent } from './ngo/ngo';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, VolunteerComponent, NgoDashboardComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: []
})
export class DashboardComponent implements OnInit {
  loading = true;
  isVolunteer = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    const localUser = this.authService.getCurrentUser();
    if (localUser) {
      this.isVolunteer = localUser.role === 'volunteer';
      this.loading = false;
      // If not volunteer and not NGO, redirect
      if (!this.isVolunteer && localUser.role !== 'ngo') {
        this.router.navigate(['/']);
      }
      return;
    }

    // Fetch profile to determine role
    this.authService.getProfile().subscribe({
      next: (res: any) => {
        if (res?.success && res.data?.user) {
          this.isVolunteer = res.data.user.role === 'volunteer';
        } else {
          // invalid profile, redirect to login
          this.router.navigate(['/login']);
        }
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Failed to fetch profile for dashboard routing', err);
        this.router.navigate(['/login']);
      }
    });
  }
}
