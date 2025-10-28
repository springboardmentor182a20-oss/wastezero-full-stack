// overview.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router'; // ✅ ADD RouterLink for the 'View All' links
import { ApplicationService } from '../../../../services/application.service'; 
import { timeAgo } from '../../../../utils/time-ago.helper'; 
import { VolunteerApplication } from '../../components/volunteers/application.model'; 
import { Observable } from 'rxjs'; // For potential future async pipe usage

// Interfaces for our data structures (good practice!)
interface StatCard {
  title: string;
  value: number;
  change: string; // Used for icon/color logic, will be updated to fetch from backend or calculated if needed
  icon: 'briefcase' | 'users' | 'clock' | 'check'; // Use your existing icons
  color: 'blue' | 'green' | 'orange' | 'purple';
}

interface Notification {
  title: string;
  time: string;
}

interface UpcomingEvent {
  title: string;
  date: string;
  volunteers: number;
}


@Component({
  selector: 'app-overview',
  standalone: true,
  // Added RouterLink here for the view-all-link in the HTML
  imports: [CommonModule, RouterLink], 
  templateUrl: './overview.html',
  styleUrls: ['./overview.css']
})
export class Overview implements OnInit { 

  // Dashboard Cards - Initial structure with zero values and loading state
  statCards: StatCard[] = [
    { title: 'Pending Applications', value: 0, change: 'fetching data...', icon: 'clock', color: 'orange' },
    { title: 'Interview Scheduled', value: 0, change: 'fetching data...', icon: 'clock', color: 'blue' },
    { title: 'Active Volunteers', value: 0, change: 'fetching data...', icon: 'users', color: 'green' },
    { title: 'Past Volunteers', value: 0, change: 'fetching data...', icon: 'check', color: 'purple' }
  ];

  // Explicitly type the recent applications array for better type safety
  recentApplications: { name: string, role: string, status: string, time: string, avatar: string }[] = []; 
  
  // Static data for recent notifications
  recentNotifications: Notification[] = [
    { title: 'New volunteer application for Healthcare Assistant role', time: '30 min ago' },
    { title: 'Community Clean-up Drive is fully staffed', time: '2 hours ago' },
    { title: 'Reminder: Review pending applications', time: '1 day ago' }
  ];

  // Static data for upcoming events (will be rendered in HTML)
  upcomingEvents: UpcomingEvent[] = [
    { title: 'Community Clean-up Drive', date: 'Oct 5, 2024', volunteers: 15 },
    { title: 'Educational Workshop', date: 'Oct 8, 2024', volunteers: 8 },
    { title: 'Food Distribution', date: 'Oct 12, 2024', volunteers: 22 },
    { title: 'Winter Clothing Donation', date: 'Nov 1, 2024', volunteers: 10 }
  ];

  // Dependency Injection: Inject the required services
  constructor(private applicationService: ApplicationService) {}

  // Lifecycle Hook: Fetch data on component initialization
  ngOnInit(): void {
    this.fetchDashboardData();
    this.fetchRecentApplications();
  }
  
  /**
   * Fetches the dashboard statistics (total applications, active volunteers, etc.).
   */
  fetchDashboardData(): void {
    this.applicationService.getDashboardStats().subscribe({
      next: (stats) => {
        // Map the fetched statistics to the statCards array
        this.statCards = [
          { title: 'Pending Applications', value: stats.pendingApplications, change: 'Data synced', icon: 'clock', color: 'orange' },
          { title: 'Interview Scheduled', value: stats.interviewApplications, change: 'Data synced', icon: 'clock', color: 'blue' },
          { title: 'Active Volunteers', value: stats.activeVolunteers, change: 'Data synced', icon: 'users', color: 'green' },
          { title: 'Past Volunteers', value: stats.pastVolunteers, change: 'Data synced', icon: 'check', color: 'purple' }
        ];
      },
      error: (err) => {
        console.error('Failed to fetch dashboard stats', err);
        // Professional Error Handling: Update change text to indicate failure
        this.statCards.forEach(card => card.change = 'Failed to load');
      }
    });
  }

  /**
   * Fetches recent volunteer applications, filters them, and formats them for display.
   */
  fetchRecentApplications(): void {
    // Note: Assuming getNgoApplications returns an Observable<VolunteerApplication[]>
    this.applicationService.getNgoApplications().subscribe({
      next: (applications: VolunteerApplication[]) => {
        // Sort by appliedAt descending (most recent first) and take the top 4
        this.recentApplications = applications
          // Only show relevant statuses for the 'Recent' list
          .filter(app => ['pending', 'approved', 'interview_scheduled'].includes(app.applicationDetails.status))
          // Sort by timestamp if appliedAt is a date/number (assuming backend returns pre-sorted or we sort here)
          // .sort((a, b) => new Date(b.applicationDetails.appliedAt).getTime() - new Date(a.applicationDetails.appliedAt).getTime())
          .slice(0, 4) // Limit to 4 for the "Recent" card
          .map(app => ({
            name: `${app.volunteerInfoSnapshot.firstName} ${app.volunteerInfoSnapshot.lastName}`,
            role: app.opportunityInfoSnapshot.title, // Opportunity Title is a good role description
            // Transform status for badge class binding in HTML
            status: app.applicationDetails.status === 'interview_scheduled' ? 'interview' : app.applicationDetails.status,
            time: timeAgo(app.applicationDetails.appliedAt), // Use helper for time
            // Generate initials for the avatar
            avatar: app.volunteerInfoSnapshot.firstName[0].toUpperCase() + app.volunteerInfoSnapshot.lastName[0].toUpperCase()
          }));
      },
      error: (err) => {
        console.error('Failed to fetch recent applications', err);
        // Handle error state gracefully, e.g., clear list or show message
        this.recentApplications = []; 
      }
    });
  }
  
  // Expose helper to template
  timeAgo = timeAgo;
}