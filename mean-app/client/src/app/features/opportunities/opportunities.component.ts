import { Component, OnInit } from '@angular/core';
import { Opportunity, OpportunitiesService } from './opportunities.service';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-opportunities',
  templateUrl: './opportunities.component.html',
  styleUrls: ['./opportunities.component.scss']
})
export class OpportunitiesComponent implements OnInit {
  opportunities: Opportunity[] = [];
  filteredOpportunities: Opportunity[] = [];
  
  // Filter states
  selectedSkills: string[] = [];
  selectedLocations: string[] = [];
  selectedStatus: 'all' | 'open' | 'closed' = 'open';
  searchTerm: string = '';
  
  // Available filters (will be populated from data)
  availableSkills: string[] = [];
  availableLocations: string[] = [];
  
  // Loading and error states
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  
  // User info
  userRole: string = '';
  userId: string = '';

  // Modal state
  showDetailsModal: boolean = false;
  selectedOpportunity: Opportunity | null = null;

  // Edit modal state
  showEditModal: boolean = false;
  editingOpportunity: Opportunity | null = null;
  editForm = {
    title: '',
    description: '',
    location: '',
    duration: '',
    required_skills: [] as string[],
    status: 'open' as 'open' | 'closed'
  };

  // Create modal state
  showCreateModal: boolean = false;
  createForm = {
    title: '',
    description: '',
    location: '',
    duration: '',
    required_skills: [] as string[],
    status: 'open' as 'open' | 'closed'
  };

  constructor(
    private opportunitiesService: OpportunitiesService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    console.log('Opportunities component initialized');
    this.loadUserInfo();
    this.loadOpportunities();
    
    // Check if we need to open create modal from query params
    this.route.queryParams.subscribe(params => {
      if (params['action'] === 'create' && this.userRole === 'ngo') {
        this.openCreateModal();
      }
    });
  }

  loadUserInfo(): void {
    const user = localStorage.getItem('currentUser');
    console.log('Retrieved user from localStorage:', user);
    if (user) {
      const userData = JSON.parse(user);
      this.userRole = userData.role;
      this.userId = userData._id;
      console.log('User Role:', this.userRole, 'User ID:', this.userId);
    } else {
      console.error('No user found in localStorage');
    }
  }

  loadOpportunities(): void {
    this.isLoading = true;
    this.errorMessage = '';

    // For NGOs, load their own opportunities
    if (this.userRole === 'ngo' && this.userId) {
      this.opportunitiesService.getOpportunitiesByNGO(this.userId).subscribe({
        next: (response) => {
          console.log('NGO opportunities response:', response);
          if (response.success) {
            this.opportunities = Array.isArray(response.data) ? response.data : [response.data];
            console.log('Loaded NGO opportunities:', this.opportunities);
            this.extractFilterOptions();
            this.applyFilters();
            this.isLoading = false;
          } else {
            this.errorMessage = response.message || 'Failed to load opportunities';
            this.isLoading = false;
          }
        },
        error: (error) => {
          console.error('Error loading NGO opportunities:', error);
          this.errorMessage = error.error?.message || 'Failed to load opportunities';
          this.isLoading = false;
        }
      });
    } else {
      // For volunteers, load all open opportunities
      this.opportunitiesService.getAllOpportunities().subscribe({
        next: (response) => {
          console.log('Opportunities response:', response);
          if (response.success) {
            this.opportunities = Array.isArray(response.data) ? response.data : [response.data];
            
            // Filter only open opportunities for volunteers
            if (this.userRole === 'volunteer') {
              this.opportunities = this.opportunities.filter(opp => opp.status === 'open');
            }
            
            console.log('Loaded opportunities:', this.opportunities);
            this.extractFilterOptions();
            this.applyFilters();
            this.isLoading = false;
          } else {
            this.errorMessage = response.message || 'Failed to load opportunities';
            this.isLoading = false;
          }
        },
        error: (error) => {
          console.error('Error loading opportunities:', error);
          this.errorMessage = error.error?.message || 'Failed to load opportunities';
          this.isLoading = false;
        }
      });
    }
  }

  extractFilterOptions(): void {
    // Extract unique skills
    const skillsSet = new Set<string>();
    const locationsSet = new Set<string>();
    
    this.opportunities.forEach(opp => {
      opp.required_skills.forEach(skill => skillsSet.add(skill));
      if (opp.location) locationsSet.add(opp.location);
    });
    
    this.availableSkills = Array.from(skillsSet).sort();
    this.availableLocations = Array.from(locationsSet).sort();
  }

  applyFilters(): void {
    let filtered = [...this.opportunities];

    // Filter by status
    if (this.selectedStatus !== 'all') {
      filtered = filtered.filter(opp => opp.status === this.selectedStatus);
    }

    // Filter by skills
    if (this.selectedSkills.length > 0) {
      filtered = filtered.filter(opp => 
        this.selectedSkills.some(skill => opp.required_skills.includes(skill))
      );
    }

    // Filter by locations
    if (this.selectedLocations.length > 0) {
      filtered = filtered.filter(opp => 
        this.selectedLocations.includes(opp.location)
      );
    }

    // Filter by search term
    if (this.searchTerm.trim()) {
      const search = this.searchTerm.toLowerCase();
      filtered = filtered.filter(opp => 
        opp.title.toLowerCase().includes(search) ||
        opp.description.toLowerCase().includes(search) ||
        opp.ngo_id.organizationName?.toLowerCase().includes(search)
      );
    }

    this.filteredOpportunities = filtered;
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  toggleSkillFilter(skill: string): void {
    const index = this.selectedSkills.indexOf(skill);
    if (index > -1) {
      this.selectedSkills.splice(index, 1);
    } else {
      this.selectedSkills.push(skill);
    }
    this.applyFilters();
  }

  toggleLocationFilter(location: string): void {
    const index = this.selectedLocations.indexOf(location);
    if (index > -1) {
      this.selectedLocations.splice(index, 1);
    } else {
      this.selectedLocations.push(location);
    }
    this.applyFilters();
  }

  onStatusChange(): void {
    this.applyFilters();
  }

  resetFilters(): void {
    this.selectedSkills = [];
    this.selectedLocations = [];
    this.selectedStatus = 'open';
    this.searchTerm = '';
    this.applyFilters();
  }

  applyToOpportunity(opportunity: Opportunity): void {
    if (!this.userId) {
      this.errorMessage = 'Please login to apply';
      setTimeout(() => {
        this.router.navigate(['/auth/login']);
      }, 2000);
      return;
    }

    // Check if user is volunteer
    if (this.userRole !== 'volunteer') {
      this.errorMessage = 'Only volunteers can apply to opportunities. You are logged in as: ' + this.userRole;
      return;
    }

    console.log('Applying to opportunity:', opportunity._id);
    console.log('User role:', this.userRole);
    console.log('User ID:', this.userId);

    this.isLoading = true;
    this.opportunitiesService.applyToOpportunity(opportunity._id).subscribe({
      next: (response) => {
        console.log('Application response:', response);
        if (response.success) {
          this.successMessage = 'Application submitted successfully! View your application status in Dashboard.';
          setTimeout(() => {
            this.successMessage = '';
            // Redirect to dashboard instead of applications page
            this.router.navigate(['/dashboard']);
          }, 3000);
        } else {
          this.errorMessage = response.message || 'Failed to apply';
        }
        this.isLoading = false;
        setTimeout(() => this.errorMessage = '', 3000);
      },
      error: (error) => {
        console.error('Error applying to opportunity:', error);
        console.error('Error status:', error.status);
        console.error('Error details:', error.error);
        
        if (error.status === 403) {
          this.errorMessage = 'Access denied. Only volunteers can apply. Your role: ' + this.userRole;
        } else {
          this.errorMessage = error.error?.message || 'Failed to submit application';
        }
        
        this.isLoading = false;
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });
  }

  viewDetails(opportunity: Opportunity): void {
    console.log('Opening details for:', opportunity);
    this.selectedOpportunity = opportunity;
    this.showDetailsModal = true;
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedOpportunity = null;
  }

  editOpportunity(opportunity: Opportunity): void {
    console.log('Editing opportunity:', opportunity);
    this.editingOpportunity = opportunity;
    this.editForm = {
      title: opportunity.title,
      description: opportunity.description,
      location: opportunity.location,
      duration: opportunity.duration,
      required_skills: [...opportunity.required_skills],
      status: opportunity.status
    };
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.editingOpportunity = null;
    this.editForm = {
      title: '',
      description: '',
      location: '',
      duration: '',
      required_skills: [],
      status: 'open'
    };
  }

  saveOpportunity(): void {
    if (!this.editingOpportunity) return;

    if (!this.editForm.title || !this.editForm.description) {
      this.errorMessage = 'Title and description are required';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.isLoading = true;
    this.opportunitiesService.updateOpportunity(this.editingOpportunity._id, this.editForm).subscribe({
      next: (response) => {
        console.log('Update response:', response);
        if (response.success) {
          this.successMessage = 'Opportunity updated successfully!';
          this.closeEditModal();
          this.loadOpportunities(); // Reload the list
        } else {
          this.errorMessage = response.message || 'Failed to update opportunity';
        }
        this.isLoading = false;
        setTimeout(() => {
          this.successMessage = '';
          this.errorMessage = '';
        }, 3000);
      },
      error: (error) => {
        console.error('Error updating opportunity:', error);
        this.errorMessage = error.error?.message || 'Failed to update opportunity';
        this.isLoading = false;
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  deleteOpportunity(opportunity: Opportunity): void {
    console.log('Deleting opportunity:', opportunity);
    
    if (!confirm(`Are you sure you want to delete "${opportunity.title}"?\n\nThis action cannot be undone.`)) {
      return;
    }

    this.isLoading = true;
    this.opportunitiesService.deleteOpportunity(opportunity._id).subscribe({
      next: (response) => {
        console.log('Delete response:', response);
        if (response.success) {
          this.successMessage = 'Opportunity deleted successfully!';
          this.loadOpportunities(); // Reload the list
        } else {
          this.errorMessage = response.message || 'Failed to delete opportunity';
        }
        this.isLoading = false;
        setTimeout(() => {
          this.successMessage = '';
          this.errorMessage = '';
        }, 3000);
      },
      error: (error) => {
        console.error('Error deleting opportunity:', error);
        this.errorMessage = error.error?.message || 'Failed to delete opportunity';
        this.isLoading = false;
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  addSkillToEdit(input: HTMLInputElement): void {
    const skill = input?.value.trim();
    if (skill && !this.editForm.required_skills.includes(skill)) {
      this.editForm.required_skills.push(skill);
      input.value = '';
    }
  }

  removeSkillFromEdit(skill: string): void {
    this.editForm.required_skills = this.editForm.required_skills.filter(s => s !== skill);
  }

  // Create Opportunity Methods
  openCreateModal(): void {
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
    this.createForm = {
      title: '',
      description: '',
      location: '',
      duration: '',
      required_skills: [],
      status: 'open'
    };
  }

  createOpportunity(): void {
    if (!this.createForm.title || !this.createForm.description) {
      this.errorMessage = 'Title and description are required';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.isLoading = true;
    const opportunityData = {
      ...this.createForm,
      ngo_id: this.userId
    };

    this.opportunitiesService.createOpportunity(opportunityData).subscribe({
      next: (response) => {
        console.log('Create response:', response);
        if (response.success) {
          this.successMessage = 'Opportunity created successfully!';
          this.closeCreateModal();
          this.loadOpportunities(); // Reload the list
        } else {
          this.errorMessage = response.message || 'Failed to create opportunity';
        }
        this.isLoading = false;
        setTimeout(() => {
          this.successMessage = '';
          this.errorMessage = '';
        }, 3000);
      },
      error: (error) => {
        console.error('Error creating opportunity:', error);
        this.errorMessage = error.error?.message || 'Failed to create opportunity';
        this.isLoading = false;
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  addSkillToCreate(input: HTMLInputElement): void {
    const skill = input?.value.trim();
    if (skill && !this.createForm.required_skills.includes(skill)) {
      this.createForm.required_skills.push(skill);
      input.value = '';
    }
  }

  removeSkillFromCreate(skill: string): void {
    this.createForm.required_skills = this.createForm.required_skills.filter(s => s !== skill);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}
