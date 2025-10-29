import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService, NgoDashboardData } from '../../../services/dashboard.service';
import { environment } from '../../../../environments/environment';
import { ApplicationsComponent } from '../../applications/applications.component';

@Component({
  selector: 'app-ngo-dashboard',
  standalone: true,
  imports: [CommonModule, ApplicationsComponent],
  // the existing template/style files are named `ngo.html`/`ngo.css`
  templateUrl: './ngo.html',
  styleUrls: ['./ngo.css']
})
export class NgoDashboardComponent implements OnInit {
  activeSection: string = 'dashboard';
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
    this.activeSection = section;
  }

  onViewAllApplications(): void {
    console.log('View all applications clicked, switching to applications view');
    this.activeSection = 'applications';
  }

  onCreateOpportunity(): void {
    console.log('Create New Opportunity clicked (noop)');
  }

  onViewMessages(): void {
    console.log('View Messages clicked (noop)');
  }
}

