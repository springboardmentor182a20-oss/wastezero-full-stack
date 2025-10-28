import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common'; // ✅ Added DatePipe for better template usage
import { FormsModule, NgForm } from '@angular/forms'; // ✅ Added NgForm for type-safe form reference
import { Router } from '@angular/router'; 
import { ApplicationService } from '../../../../services/application.service'; 
import { VolunteerApplication } from './application.model';

@Component({
  selector: 'app-volunteers',
  standalone: true,
  // ✅ Added DatePipe to imports for use in the template
  imports: [CommonModule, FormsModule, DatePipe], 
  templateUrl: './volunteers.html',
  styleUrl: './volunteers.css',
  // ✅ Added DatePipe as a provider as it's used in the component
  providers: [DatePipe] 
})
export class Volunteers implements OnInit {
  
  // ✅ Using inject() pattern for consistency
  private router = inject(Router); 
  // ✅ Inject ApplicationService using modern approach
  private applicationService = inject(ApplicationService);

  // --- Tab State ---
  activeTab: 'applications' | 'interview' | 'active' | 'past' = 'applications';

  // --- Modal States ---
  showDetailsModal = false;
  showSendMessageModal = false; // Note: openSendMessage navigates away, so this modal is not used
  showInterviewModal = false;
  showReviewModal = false;
  showCertificateModal = false; 
  showFilters = false;

  // --- Data States ---
  isLoading = true;
  error: string | null = null;
  searchTerm = '';

  /** Holds the single source of truth from the API */
  allApplications: VolunteerApplication[] = [];
  
  /** Holds the specific application being viewed in a modal */
  selectedApplication: VolunteerApplication | null = null;

  // --- Form Data for Modals ---
  messageData = { subject: '', body: '' };
  // ✅ Use Date objects for better handling in TS/Forms
  interviewData = { 
    date: new Date().toISOString().substring(0, 10), // Default to today's date string 'YYYY-MM-DD'
    time: '09:00', 
    type: 'Virtual', // Changed default to 'Virtual' as it's often more common
    notes: '' 
  };
  
  reviewData: {
    rating: 'Excellent' | 'Good' | 'Average' | null;
    feedback: string;
    hours: number | null;
  } = { rating: null, feedback: '', hours: null };

  activeFilters: {
    status: string[];
    location: string[];
    performance: string[];
    skills: string[];
  } = { status: [], location: [], performance: [], skills: [] };
  
  // Deep clone for temporary filter state
  tempFilters = JSON.parse(JSON.stringify(this.activeFilters));

  mockFilterOptions = {
    locations: ['Remote', 'Downtown', 'Community Center', 'Shelter', 'Park'],
    skills: ['Leadership', 'Environmental Awareness', 'Teaching', 'Fundraising', 'Event Planning', 'Tutoring']
  }

  // --- Computed Properties (Getters) ---
  
  /** * @description Applies search and filters across all applications.
   * Logic is robust and kept as is.
   */
  get filteredApplications(): VolunteerApplication[] {
    let applications = this.allApplications;

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      applications = applications.filter(app =>
        (app.volunteerInfoSnapshot.firstName?.toLowerCase().includes(term)) ||
        (app.volunteerInfoSnapshot.lastName?.toLowerCase().includes(term)) ||
        (app.opportunityInfoSnapshot.title?.toLowerCase().includes(term)) ||
        (app.volunteerInfoSnapshot.email?.toLowerCase().includes(term))
      );
    }

    if (this.activeFilters.status.length > 0) {
      applications = applications.filter(app => this.activeFilters.status.includes(app.applicationDetails.status));
    }
    if (this.activeFilters.performance.length > 0) {
      applications = applications.filter(app => 
        app.review.performanceRating && this.activeFilters.performance.includes(app.review.performanceRating)
      );
    }
    // ✅ Added case-insensitive checking for location and null/undefined checks
    if (this.activeFilters.location.length > 0) {
      applications = applications.filter(app => 
        app.volunteerInfoSnapshot.location && 
        this.activeFilters.location.some(loc => app.volunteerInfoSnapshot.location!.toLowerCase().includes(loc.toLowerCase()))
      );
    }
    // ✅ Added case-insensitive checking for skills and null/undefined checks
    if (this.activeFilters.skills.length > 0) {
      applications = applications.filter(app => 
        app.volunteerInfoSnapshot.skills && 
        this.activeFilters.skills.every(skill => {
            const skillLower = skill.toLowerCase();
            return app.volunteerInfoSnapshot.skills!.some(s => s.toLowerCase().includes(skillLower));
        })
      );
    }

    return applications;
  }

  // Filtered applications based on the active tab's status
  get applications(): VolunteerApplication[] {
    return this.filteredApplications.filter(
      (app) => app.applicationDetails.status === 'pending'
    );
  }

  get interviewApplications(): VolunteerApplication[] {
    return this.filteredApplications.filter(
      (app) => app.applicationDetails.status === 'interview_scheduled'
    );
  }

  get activeVolunteers(): VolunteerApplication[] {
    return this.filteredApplications.filter((app) => 
      app.applicationDetails.status === 'approved'
    );
  }

  get pastVolunteers(): VolunteerApplication[] {
    return this.filteredApplications.filter((app) => 
      app.applicationDetails.status === 'completed' ||
      app.applicationDetails.status === 'rejected'
    );
  }

  // ✅ Constructor is now cleaner with inject()
  // constructor(private applicationService: ApplicationService) {}

  ngOnInit(): void {
    this.loadApplications();
  }

  // --- Data Loading & Filtering Methods ---

  loadApplications(): void {
    this.isLoading = true;
    this.error = null;
    this.applicationService.getNgoApplications().subscribe({
      next: (data: VolunteerApplication[]) => {
        // ✅ Sort applications by date applied (newest first) for 'applications' tab
        this.allApplications = data.sort((a, b) => 
          new Date(b.applicationDetails.appliedAt).getTime() - new Date(a.applicationDetails.appliedAt).getTime()
        );
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Failed to load applications', err);
        this.error = 'Could not load applications. Please try again later.';
        this.isLoading = false;
      }
    });
  }

  selectTab(tab: 'applications' | 'interview' | 'active' | 'past') {
    this.activeTab = tab;
    // ✅ Clear search term on tab change to ensure context is fresh
    this.searchTerm = '';
  }
  
  // --- API Call & Action Methods ---

  updateStatus(application: VolunteerApplication, status: 'pending' | 'approved' | 'rejected' | 'completed'): void {
    if (!confirm(`Are you sure you want to change the status to ${this.formatStatus(status)} for ${application.volunteerInfoSnapshot.firstName}?`)) {
      return;
    }
    
    // Optimistic UI update with rollback
    const originalApp = JSON.parse(JSON.stringify(application));
    const appIndex = this.allApplications.findIndex(a => a._id === application._id);
    const originalStatus = application.applicationDetails.status;

    if (appIndex > -1) {
      this.allApplications[appIndex].applicationDetails.status = status;
      // ✅ Use ISO format for date consistency
      const now = new Date().toISOString(); 
      if(status === 'approved') this.allApplications[appIndex].applicationDetails.approvedAt = now;
      if(status === 'rejected') this.allApplications[appIndex].applicationDetails.rejectedAt = now;
      if(status === 'completed') this.allApplications[appIndex].applicationDetails.completedAt = now;
    }
    
    this.closeModal(); 

    this.applicationService.updateApplicationStatus(application._id, status).subscribe({
      next: (response: { application: VolunteerApplication }) => {
        if (appIndex > -1) {
          // Final successful update from API
          this.allApplications[appIndex] = response.application;
        }
        console.log(`Application ${application._id} status updated to ${status}`);
        // Optionally switch tab after approval/rejection to show them in 'active'/'past'
        if(status === 'approved') this.selectTab('active');
        if(status === 'rejected') this.selectTab('past');
      },
      error: (err: any) => {
        // Rollback on API failure
        if (appIndex > -1) {
          this.allApplications[appIndex] = originalApp;
          this.allApplications[appIndex].applicationDetails.status = originalStatus; // Ensure status is rolled back
        }
        console.error('Failed to update status', err);
        alert('Action failed: Could not update volunteer status. Check console for details.');
      }
    });
  }

  scheduleInterview(): void {
    if (!this.selectedApplication) return;
    
    const app = this.selectedApplication;
    const originalApp = JSON.parse(JSON.stringify(app));
    const appIndex = this.allApplications.findIndex(a => a._id === app._id);
    
    // Create payload for API
    const interviewPayload = {
      ...this.interviewData,
      // API expects string status update
      status: 'interview_scheduled' 
    };

    if(appIndex > -1) {
      // Optimistic UI update
      this.allApplications[appIndex].applicationDetails.status = 'interview_scheduled';
      this.allApplications[appIndex].interview = {
          isScheduled: true,
          scheduledAt: new Date().toISOString(),
          interviewDate: this.interviewData.date,
          interviewTime: this.interviewData.time,
          interviewType: this.interviewData.type as 'In-Person' | 'Virtual',
          notes: this.interviewData.notes,
      };
    }
    
    this.applicationService.scheduleInterview(app._id, interviewPayload).subscribe({
        next: (response: { application: VolunteerApplication }) => {
          if (appIndex > -1) {
            this.allApplications[appIndex] = response.application;
          }
          console.log(`Interview scheduled for ${app._id}`);
          this.closeModal();
          this.selectTab('interview'); // Move to the interview tab
        },
        error: (err: any) => {
          // Rollback on API failure
          if(appIndex > -1) {
            this.allApplications[appIndex] = originalApp;
          }
          console.error('Failed to schedule interview', err);
          alert('Action failed: Could not schedule interview. Check console for details.');
        }
    });
    
    // Reset interview form data
    this.interviewData = { date: new Date().toISOString().substring(0, 10), time: '09:00', type: 'Virtual', notes: '' };
  }

  sendMessage(): void {
    if (!this.selectedApplication) return;
    // ✅ The HTML is set up to use the message modal, but the TS routes to a chat page.
    // I will keep the routing logic for openSendMessage, and keep this function as a stub for the unused modal.
    console.log('Sending message via modal (DUMMY CALL):', this.selectedApplication.volunteerInfoSnapshot.email);
    console.log('Subject:', this.messageData.subject);
    console.log('Body:', this.messageData.body);
    alert('Message modal is a demo. No message was sent. The preferred method is the "openSendMessage" button which routes to a chat page.');
    this.closeModal();
  }

  submitReview(): void {
    if (!this.selectedApplication || !this.reviewData.rating || this.reviewData.hours === null) {
      console.error('Review form is incomplete or rating/hours are missing.');
      alert('Please select a rating and enter hours completed.');
      return;
    }
    
    const app = this.selectedApplication;
    const originalApp = JSON.parse(JSON.stringify(app));
    const appIndex = this.allApplications.findIndex(a => a._id === app._id);

    // Create a rollback object for review data
    const originalReview = JSON.parse(JSON.stringify(app.review));
    const originalStatus = app.applicationDetails.status;
    
    const now = new Date().toISOString();
    const reviewPayload = {
      rating: this.reviewData.rating,
      feedback: this.reviewData.feedback,
      hours: this.reviewData.hours,
      status: 'completed' // Explicitly set status to completed after review
    };

    if(appIndex > -1) {
      // Optimistic UI update
      this.allApplications[appIndex].review.performanceRating = this.reviewData.rating;
      this.allApplications[appIndex].review.feedback = this.reviewData.feedback;
      this.allApplications[appIndex].review.hoursCompleted = this.reviewData.hours;
      this.allApplications[appIndex].review.reviewedAt = now;
      this.allApplications[appIndex].applicationDetails.status = 'completed';
      this.allApplications[appIndex].applicationDetails.completedAt = now;
    }

    this.applicationService.updateApplicationDetails(app._id, reviewPayload).subscribe({
      next: (response: { application: VolunteerApplication }) => {
        if (appIndex > -1) {
          this.allApplications[appIndex] = response.application;
        }
        this.closeModal();
        this.selectTab('past'); 
      },
      error: (err: any) => {
        // Rollback on API failure
        if(appIndex > -1) {
          this.allApplications[appIndex].review = originalReview;
          this.allApplications[appIndex].applicationDetails.status = originalStatus;
        }
        console.error('Failed to submit review', err);
        alert('Action failed: Could not submit review. Check console for details.');
      }
    });
  }

  selectRating(rating: 'Excellent' | 'Good' | 'Average') {
    this.reviewData.rating = rating;
  }

  // --- MODAL METHODS ---
  
  openDetails(app: VolunteerApplication) {
    this.selectedApplication = app;
    this.showDetailsModal = true;
  }

  openSendMessage(app: VolunteerApplication) {
    this.closeModal(); 
    // Use the explicit volunteerId from the snapshot or fallback
    const volunteerId = app.volunteerInfoSnapshot.volunteerId || app.volunteerId; 
    
    // ✅ Check if the ID exists before routing
    if (volunteerId) {
      this.router.navigate(['/ngo-dashboard/messages'], { 
        queryParams: { volunteerId: volunteerId } 
      });
    } else {
      console.error("Volunteer ID is missing. Cannot open message chat.");
      alert('Cannot start chat: Volunteer ID is missing.');
    }
  }
  
  openInterview(app: VolunteerApplication) {
    this.selectedApplication = app;
    this.showDetailsModal = false; 
    // Reset interview form to ensure fresh data
    this.interviewData = { date: new Date().toISOString().substring(0, 10), time: '09:00', type: 'Virtual', notes: '' };
    this.showInterviewModal = true;
  }
  
  openReview(app: VolunteerApplication) {
    this.selectedApplication = app;
    // Pre-fill review data if it exists
    this.reviewData = {
      rating: app.review.performanceRating,
      feedback: app.review.feedback || '',
      hours: app.review.hoursCompleted || null
    };
    this.showReviewModal = true;
  }
  
  openCertificate(app: VolunteerApplication) {
    this.selectedApplication = app;
    // This is likely a placeholder for a future API call/PDF generation
    alert(`Generating certificate for ${app.volunteerInfoSnapshot.firstName}... (Feature in development)`);
    this.showCertificateModal = true;
  }

  closeModal() {
    this.showDetailsModal = false;
    this.showSendMessageModal = false;
    this.showInterviewModal = false;
    this.showReviewModal = false;
    this.showCertificateModal = false;
    this.selectedApplication = null;
    this.messageData = { subject: '', body: '' };
    // Reset interview and review data only on a successful action, not just closing.
    // Keeping a soft reset here for a clean experience if the user cancels.
    this.interviewData = { date: new Date().toISOString().substring(0, 10), time: '09:00', type: 'Virtual', notes: '' };
    this.reviewData = { rating: null, feedback: '', hours: null };
  }

  // --- FILTER PANEL METHODS ---
  // Logic is robust and kept as is.

  toggleFilters() {
    this.showFilters = !this.showFilters;
    if (this.showFilters) {
      // Deep clone on opening the panel
      this.tempFilters = JSON.parse(JSON.stringify(this.activeFilters));
    }
  }

  applyFilters() {
    // Apply temporary filters to active filters
    this.activeFilters = JSON.parse(JSON.stringify(this.tempFilters));
    this.showFilters = false;
  }

  clearFilters() {
    // Clear both active and temporary filters
    this.activeFilters = { status: [], location: [], performance: [], skills: [] };
    this.tempFilters = JSON.parse(JSON.stringify(this.activeFilters));
  }

  onFilterChange(category: 'status' | 'location' | 'performance' | 'skills', value: string, event: any) {
    const isChecked = event.target.checked;
    const set = new Set(this.tempFilters[category]);
    if (isChecked) {
      set.add(value);
    } else {
      set.delete(value);
    }
    this.tempFilters[category] = Array.from(set);
  }
  
  // --- HELPER METHODS ---

  getInitials(firstName: string | undefined | null, lastName: string | undefined | null): string {
    const f = firstName ? firstName[0] : '';
    const l = lastName ? lastName[0] : '';
    return `${f}${l}`.toUpperCase();
  }

  /** * @description Formats snake_case status to Title Case with spaces for display.
   */
  formatStatus(status: string): string {
    if (!status) return '';
    return status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }
}