// client/src/app/dashboards/volunteer-dashboard/components/overview/overview.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Import CommonModule
import { VolunteerService, DashboardSummary, ActiveProject } from '../../../../services/volunteer.service';
import { RouterLink } from '@angular/router'; // For quick actions links

// Assuming you have an Angular module setup that imports these, 
// for standalone component, you need to import them explicitly:
@Component({
  selector: 'app-overview',
  // Make the component standalone and import necessary modules
  standalone: true, 
  imports: [CommonModule, RouterLink], 
  templateUrl: './overview.html',
  styleUrl: './overview.css'
})
export class Overview implements OnInit {
  // Initialize with null or default values
  summary: DashboardSummary | null = null;
  activeProjects: ActiveProject[] = [];
  isLoading: boolean = true;
  error: string | null = null;
  currentDate = new Date();

  constructor(private volunteerService: VolunteerService) {}

  ngOnInit(): void {
    this.fetchDashboardData();
  }

  fetchDashboardData(): void {
    this.isLoading = true;
    this.error = null;
    
    // Simulating the user's name for the welcome message from your saved data
    // In a real app, you would fetch this from an auth service or the full profile.
    const userName = 'Sathishkumar'; // Pulled from your saved MongoDB data
    
    this.volunteerService.getDashboardOverview().subscribe({
      next: (data) => {
        this.summary = data;
        // Only show the first two projects
        this.activeProjects = data.activeProjectList.slice(0, 2); 
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching dashboard data', err);
        this.error = `Failed to load dashboard data. Please try again. (Details: ${err.message})`;
        this.isLoading = false;
      }
    });
  }

  // Helper function to format the next session date
  formatNextSession(dateStr: Date | string | undefined): string {
    if (!dateStr) return 'TBD';
    const date = new Date(dateStr);
    // Format as DD/MM/YYYY
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  // Helper for the welcome message
  getWelcomeMessage(): string {
    const hours = this.currentDate.getHours();
    let timeOfDay: string;
    if (hours < 12) {
      timeOfDay = 'Good Morning';
    } else if (hours < 18) {
      timeOfDay = 'Good Afternoon';
    } else {
      timeOfDay = 'Good Evening';
    }
    // Using the name from your saved volunteer data
    const firstName = 'Sathishkumar'; 
    return `${timeOfDay}, ${firstName}!`;
  }
}