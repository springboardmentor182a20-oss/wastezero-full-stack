import { Component } from '@angular/core';

@Component({
  selector: 'app-ngo-dashboard',
  templateUrl: './ngo-dashboard.component.html',
  styleUrls: ['./ngo-dashboard.component.css']
})
export class NgoDashboardComponent {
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

