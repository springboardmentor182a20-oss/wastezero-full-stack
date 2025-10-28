// client/src/app/dashboards/volunteer-dashboard/components/my-applications/my-applications.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApplicationService } from '../../../../services/application.service';
import { MyApplication } from './my-application.model';

@Component({
  selector: 'app-my-applications',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, TitleCasePipe], // Add TitleCasePipe
  templateUrl: './my-applications.html',
  styleUrls: ['./my-applications.css']
})
export class MyApplications implements OnInit {

  // --- State for Data and UI ---
  allApplications: MyApplication[] = [];
  displayedApplications: MyApplication[] = [];
  isLoading = true;
  error: string | null = null;

  // --- State for Tabs and Filters ---
  activeTab: 'all' | 'pending' | 'interview' | 'approved' | 'rejected' = 'all';
  searchTerm: string = '';
  sortBy: 'newest' | 'oldest' = 'newest';

  // --- State for Counts ---
  counts = {
    all: 0,
    pending: 0,
    interview: 0,
    approved: 0,
    rejected: 0
  };

  // --- State for UI actions ---
  withdrawStatus: { [appId: string]: 'idle' | 'withdrawing' } = {};
  selectedApplication: MyApplication | null = null; // For "View Details" modal

  constructor(private applicationService: ApplicationService) { }

  ngOnInit(): void {
    this.loadApplications();
  }

  /**
   * Fetches all applications for the logged-in volunteer.
   * Includes error handling for robustness.
   */
  loadApplications(): void {
    this.isLoading = true;
    this.error = null;
    this.applicationService.getVolunteerApplications().subscribe({
      next: (data) => {
        // Filter out withdrawn applications from main view
        this.allApplications = data.filter(a => a.applicationDetails.status !== 'withdrawn');
        
        this.allApplications.forEach(app => {
          this.withdrawStatus[app._id] = 'idle';
        });
        
        this.updateCounts();
        this.filterAndDisplayApplications();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to fetch applications:', err);
        // User-friendly error message
        this.error = 'Could not load your applications. Please try again later.'; 
        this.isLoading = false;
      }
    });
  }

  /**
   * Updates the counts for the stat cards and tabs.
   */
  updateCounts(): void {
    this.counts.all = this.allApplications.length;
    this.counts.pending = this.allApplications.filter(a => a.applicationDetails.status === 'pending').length;
    this.counts.interview = this.allApplications.filter(a => a.applicationDetails.status === 'interview_scheduled').length;
    this.counts.approved = this.allApplications.filter(a => a.applicationDetails.status === 'approved').length;
    this.counts.rejected = this.allApplications.filter(a => a.applicationDetails.status === 'rejected').length;
  }

  /**
   * Main logic to filter and sort the displayed applications.
   * This function is the core of the display logic.
   */
  filterAndDisplayApplications(): void {
    let filtered: MyApplication[] = this.allApplications;

    // 1. Filter by Active Tab
    if (this.activeTab !== 'all') {
      const statusToFilter = this.activeTab === 'interview' ? 'interview_scheduled' : this.activeTab;
      filtered = filtered.filter(app => app.applicationDetails.status === statusToFilter);
    }

    // 2. Filter by Search Term (Case-insensitive check across multiple fields)
    const term = this.searchTerm.toLowerCase();
    if (term) {
      filtered = filtered.filter(app =>
        app.opportunityInfoSnapshot.title?.toLowerCase().includes(term) ||
        app.opportunityInfoSnapshot.ngoName?.toLowerCase().includes(term) ||
        app.opportunityInfoSnapshot.description?.toLowerCase().includes(term)
      );
    }

    // 3. Sort
    filtered.sort((a, b) => {
      // Use appliedAt date for reliable chronological sorting
      const dateA = new Date(a.applicationDetails.appliedAt).getTime();
      const dateB = new Date(b.applicationDetails.appliedAt).getTime();
      return this.sortBy === 'newest' ? dateB - dateA : dateA - dateB;
    });

    this.displayedApplications = filtered;
  }

  /**
   * Handlers for UI changes
   */
  selectTab(tab: 'all' | 'pending' | 'interview' | 'approved' | 'rejected'): void {
    this.activeTab = tab;
    this.filterAndDisplayApplications();
  }

  onFilterChange(): void {
    this.filterAndDisplayApplications();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.sortBy = 'newest';
    this.filterAndDisplayApplications();
  }
  
  // --- Modal Controls ---
  openDetailsModal(app: MyApplication): void {
    this.selectedApplication = app;
  }

  closeDetailsModal(): void {
    this.selectedApplication = null;
  }

  /**
   * Withdraws an application with confirmation and optimistic UI update on success.
   */
  withdrawApplication(appId: string): void {
    if (!confirm('Are you sure you want to withdraw this application? This action cannot be undone.')) {
      return;
    }
    
    this.withdrawStatus[appId] = 'withdrawing';
    this.applicationService.withdrawApplication(appId).subscribe({
      next: () => {
        // On successful withdrawal, remove it from the master list and re-render
        this.allApplications = this.allApplications.filter(a => a._id !== appId);
        this.updateCounts();
        this.filterAndDisplayApplications();
      },
      error: (err) => {
        console.error('Failed to withdraw application:', err);
        this.withdrawStatus[appId] = 'idle'; // Revert state on failure
        alert('Failed to withdraw application. Please try again.');
      }
    });
  }

  /**
   * Helper function for status badge styling.
   */
  getStatusClass(status: string): string {
    switch (status) {
      case 'pending': return 'status-pending';
      case 'interview_scheduled': return 'status-interview';
      case 'approved': return 'status-approved';
      case 'rejected': return 'status-rejected';
      default: return 'status-default';
    }
  }
  
  /**
   * Formats a snake_case status string to a readable format (e.g., 'interview_scheduled' -> 'Interview Scheduled').
   */
  formatStatus(status: string): string {
    return status.replace(/_/g, ' ');
  }

  /**
   * Helper function for tag styling based on content.
   */
  getTagClass(tag: string | undefined): string {
    if (!tag) return 'tag-default';
    const lowerTag = tag.toLowerCase();
    if (lowerTag.includes('environment')) return 'tag-environment';
    if (lowerTag.includes('education')) return 'tag-education';
    if (lowerTag.includes('food')) return 'tag-hunger-relief';
    return 'tag-default';
  }
}