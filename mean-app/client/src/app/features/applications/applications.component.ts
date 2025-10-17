import { Component, OnInit } from '@angular/core';
import { Application, ApplicationsService } from './applications.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-applications',
  templateUrl: './applications.component.html',
  styleUrls: ['./applications.component.scss']
})
export class ApplicationsComponent implements OnInit {
  applications: Application[] = [];
  filteredApplications: Application[] = [];
  
  // Filter states
  selectedFilter: 'all' | 'pending' | 'accepted' | 'rejected' = 'all';
  searchTerm: string = '';
  
  // Loading and error states
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  
  // User info
  userRole: string = '';
  userId: string = '';

  constructor(
    private applicationsService: ApplicationsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('Applications component initialized');
    this.loadUserInfo();
    console.log('User Role:', this.userRole, 'User ID:', this.userId);
    this.loadApplications();
  }

  loadUserInfo(): void {
    const user = localStorage.getItem('currentUser');
    console.log('Retrieved user from localStorage:', user);
    if (user) {
      const userData = JSON.parse(user);
      this.userRole = userData.role;
      this.userId = userData._id;
      console.log('Parsed user data - Role:', this.userRole, 'ID:', this.userId);
    } else {
      console.error('No user found in localStorage');
    }
  }

  loadApplications(): void {
    this.isLoading = true;
    this.errorMessage = '';

    // Check if user is logged in
    if (!this.userRole || !this.userId) {
      this.errorMessage = 'Please login to view applications';
      this.isLoading = false;
      setTimeout(() => {
        this.router.navigate(['/auth/login']);
      }, 2000);
      return;
    }

    // For NGO: Get all applications for their opportunities
    // For Volunteer: Get their own applications
    if (this.userRole === 'ngo') {
      this.loadNGOApplications();
    } else if (this.userRole === 'volunteer') {
      this.loadVolunteerApplications();
    } else {
      this.errorMessage = 'Invalid user role';
      this.isLoading = false;
    }
  }

  loadNGOApplications(): void {
    console.log('Loading NGO applications for user ID:', this.userId);
    // You'll need to get all opportunities for this NGO first, then get applications
    // For now, we'll use a dashboard endpoint that returns all applications
    this.applicationsService.getAllApplicationsForNGO(this.userId).subscribe({
      next: (response: any) => {
        console.log('NGO applications response:', response);
        if (response.success) {
          // Extract applications from dashboard data
          // Dashboard returns 'recentApplications' with different structure
          const rawApplications = response.data.recentApplications || response.data.applications || [];
          
          // Transform dashboard data structure to match template expectations
          // Dashboard: volunteer, opportunity
          // Template: volunteer_id, opportunity_id
          this.applications = rawApplications.map((app: any) => ({
            _id: app._id,
            volunteer_id: {
              _id: app.volunteer?._id || app.volunteer_id?._id,
              name: app.volunteer?.name || app.volunteer_id?.name || 'Unknown',
              bio: app.volunteer?.bio || app.volunteer_id?.bio || 'No bio available',
              email: app.volunteer?.email || app.volunteer_id?.email || '',
              skills: app.volunteer?.skills || app.volunteer_id?.skills || []
            },
            opportunity_id: {
              _id: app.opportunity?._id || app.opportunity_id?._id,
              title: app.opportunity?.title || app.opportunity_id?.title || 'Unknown Opportunity',
              description: app.opportunity?.description || app.opportunity_id?.description || '',
              location: app.opportunity?.location || app.opportunity_id?.location || '',
              skills: app.opportunity?.skills || app.opportunity_id?.skills || [],
              ngo_id: app.opportunity?.ngo_id || app.opportunity_id?.ngo_id || ''
            },
            status: app.status,
            applied_at: app.createdAt || app.applied_at,
            updated_at: app.updatedAt || app.updated_at
          }));
          
          console.log('Transformed applications:', this.applications);
          console.log('Applications count:', this.applications.length);
          
          if (this.applications.length === 0) {
            this.errorMessage = 'No applications found. Create some opportunities first!';
          }
          
          this.applyFilters();
          this.isLoading = false;
        } else {
          console.error('Response not successful:', response);
          this.errorMessage = response.message || 'Failed to load applications';
          this.isLoading = false;
        }
      },
      error: (error) => {
        console.error('Error loading NGO applications:', error);
        console.error('Error details:', error.error);
        this.errorMessage = error.error?.message || 'Failed to load applications';
        this.isLoading = false;
      }
    });
  }

  loadVolunteerApplications(): void {
    console.log('Loading volunteer applications for user ID:', this.userId);
    this.applicationsService.getApplicationsByVolunteer(this.userId).subscribe({
      next: (response) => {
        console.log('Volunteer applications response:', response);
        if (response.success) {
          this.applications = Array.isArray(response.data) ? response.data : [response.data];
          console.log('Loaded applications:', this.applications);
          this.applyFilters();
          this.isLoading = false;
        } else {
          console.error('Response not successful:', response);
          this.errorMessage = 'Failed to load applications';
          this.isLoading = false;
        }
      },
      error: (error) => {
        console.error('Error loading volunteer applications:', error);
        console.error('Error details:', error.error);
        this.errorMessage = error.error?.message || 'Failed to load applications';
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.applications];

    // Filter by status
    if (this.selectedFilter === 'all') {
      // "All Applications" should only show pending applications
      filtered = filtered.filter(app => app.status === 'pending');
    } else {
      filtered = filtered.filter(app => app.status === this.selectedFilter);
    }

    // Filter by search term (volunteer name or opportunity title)
    if (this.searchTerm.trim()) {
      const search = this.searchTerm.toLowerCase();
      filtered = filtered.filter(app => 
        app.volunteer_id.name.toLowerCase().includes(search) ||
        app.opportunity_id.title.toLowerCase().includes(search)
      );
    }

    this.filteredApplications = filtered;
  }

  onFilterChange(filter: 'all' | 'pending' | 'accepted' | 'rejected'): void {
    this.selectedFilter = filter;
    this.applyFilters();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  resetFilters(): void {
    this.selectedFilter = 'all';
    this.searchTerm = '';
    this.applyFilters();
  }

  acceptApplication(application: Application): void {
    console.log('Accept application called for:', application._id);
    console.log('User role:', this.userRole);
    
    if (this.userRole !== 'ngo') {
      this.errorMessage = 'Only NGOs can accept applications. Your role: ' + this.userRole;
      setTimeout(() => this.errorMessage = '', 5000);
      return;
    }

    if (!application._id) {
      this.errorMessage = 'Invalid application ID';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.isLoading = true;
    console.log('Calling updateApplicationStatus API...');
    
    this.applicationsService.updateApplicationStatus(application._id, 'accepted').subscribe({
      next: (response) => {
        console.log('Accept application response:', response);
        if (response.success) {
          this.successMessage = 'Application accepted successfully';
          
          // Update status in local array
          application.status = 'accepted';
          
          // Refresh the current view (don't change tabs)
          this.applyFilters();
          
          setTimeout(() => this.successMessage = '', 3000);
        } else {
          this.errorMessage = response.message || 'Failed to accept application';
          setTimeout(() => this.errorMessage = '', 3000);
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error accepting application:', error);
        console.error('Error status:', error.status);
        console.error('Error details:', error.error);
        this.errorMessage = error.error?.message || 'Failed to accept application';
        this.isLoading = false;
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });
  }

  rejectApplication(application: Application): void {
    console.log('Reject application called for:', application._id);
    console.log('User role:', this.userRole);
    
    if (this.userRole !== 'ngo') {
      this.errorMessage = 'Only NGOs can reject applications. Your role: ' + this.userRole;
      setTimeout(() => this.errorMessage = '', 5000);
      return;
    }

    if (!application._id) {
      this.errorMessage = 'Invalid application ID';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.isLoading = true;
    console.log('Calling updateApplicationStatus API...');
    
    this.applicationsService.updateApplicationStatus(application._id, 'rejected').subscribe({
      next: (response) => {
        console.log('Reject application response:', response);
        if (response.success) {
          this.successMessage = 'Application rejected';
          
          // Update status in local array
          application.status = 'rejected';
          
          // Refresh the current view (don't change tabs)
          this.applyFilters();
          
          setTimeout(() => this.successMessage = '', 3000);
        } else {
          this.errorMessage = response.message || 'Failed to reject application';
          setTimeout(() => this.errorMessage = '', 3000);
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error rejecting application:', error);
        console.error('Error status:', error.status);
        console.error('Error details:', error.error);
        this.errorMessage = error.error?.message || 'Failed to reject application';
        this.isLoading = false;
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });
  }

  sendMessage(application: Application): void {
    // Navigate to messages page with pre-filled recipient
    this.router.navigate(['/messages'], {
      queryParams: {
        recipientId: application.volunteer_id._id,
        recipientName: application.volunteer_id.name
      }
    });
  }

  openChat(application: Application): void {
    // Navigate to chat page for this application
    this.router.navigate(['/messages/chat', application._id]);
  }

  navigateToMessages(): void {
    // Navigate to messages page
    this.router.navigate(['/messages']);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getStatusBadgeClass(status: string): string {
    const classes: { [key: string]: string } = {
      'pending': 'badge-warning',
      'accepted': 'badge-success',
      'rejected': 'badge-danger'
    };
    return classes[status] || 'badge-secondary';
  }

  getFilterCount(filter: 'all' | 'pending' | 'accepted' | 'rejected'): number {
    if (filter === 'all') {
      // "All Applications" shows only pending
      return this.applications.filter(app => app.status === 'pending').length;
    }
    return this.applications.filter(app => app.status === filter).length;
  }
}
