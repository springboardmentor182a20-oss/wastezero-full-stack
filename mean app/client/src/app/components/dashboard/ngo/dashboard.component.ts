import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService, NgoDashboardData } from '../../../services/dashboard.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-ngo-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './ngo-dashboard.component.html',
  styleUrls: ['./ngo-dashboard.component.css']
})
export class NgoDashboardComponent implements OnInit {
  loading = true;
  error: string | null = null;
  data: NgoDashboardData | null = null;

  constructor(private dashboardService: DashboardService) {}

  async ngOnInit(): Promise<void> {
    this.loading = true;
    this.error = null;
    try {
      const res: any = await this.dashboardService.getNgoDashboard().toPromise();
      // backend responds with { message, data }
      this.data = res?.data || null;

      // Dev-only override: if enabled, force zeroed dashboard values so UI shows zeros.
      // This is intentionally local-only and controlled by `environment.devOnly.forceZeroDashboard`.
      if (!environment.production && environment.devOnly?.forceZeroDashboard) {
        this.data = {
          volunteers: 0,
          applications: {
            totalReceived: 0,
            acceptedCount: 0,
            pendingCount: 0
          }
        } as NgoDashboardData;
      }
    } catch (err: any) {
      console.error('Failed to load NGO dashboard', err);
      this.error = (err?.message) || 'Failed to load dashboard';
    } finally {
      this.loading = false;
    }
  }
  onNotifications(): void {
    console.log('Notifications button clicked (noop)');
  }

  onSidebar(section: string): void {
    console.log(`Sidebar button clicked: ${section}`);
  }

  onViewAllApplications(): void {
    console.log('View all applications clicked (noop)');
  }

  onCreateOpportunity(): void {
    console.log('Create New Opportunity clicked (noop)');
  }

  onViewMessages(): void {
    console.log('View Messages clicked (noop)');
  }
}

