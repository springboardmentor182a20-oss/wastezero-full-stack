// src/app/dashboards/ngo-dashboard/components/opportunities/opportunities.ts
import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Opportunity } from './opportunity.model';
import { OpportunityService } from '../../../../services/opportunity.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs'; // For managing subscriptions

@Component({
  selector: 'app-opportunities',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './opportunities.html',
  styleUrls: ['./opportunities.css']
})
export class Opportunities implements OnInit {
  @ViewChild('oppForm') oppForm!: NgForm;
  @ViewChild('filterForm') filterForm!: NgForm; 

  isModalOpen = false;
  isFilterModalOpen = false; 

  activeTab: 'All' | 'Active' | 'Paused' | 'Deleted' = 'All'; 

  allOpportunities: Opportunity[] = [];
  deletedOpportunities: Opportunity[] = []; 
  filteredOpportunities: Opportunity[] = [];
  isLoading = true;
  isLoadingDeleted = true;
  searchTerm: string = '';

  activeFilters: { locationType: string | null; skills: string | null } = {
    locationType: null,
    skills: null
  };

  isEditMode = false;
  // Use a partial Opportunity interface for better type checking in edit/create
  currentOpportunity: Partial<Opportunity> & { 
    title?: string; // Field used in form but mapped in openEditModal
    skills?: string; // Field used in form but mapped in openEditModal
  } = {};
  
  submissionStatus: 'idle' | 'submitting' | 'success' | 'error' = 'idle';
  feedbackMessage = '';
  private routeSubscription!: Subscription; // To properly clean up subscription

  constructor(
    private opportunityService: OpportunityService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadOpportunities();
    this.loadDeletedOpportunities(); 

    // Subscribe to query params for external actions (e.g., from another page)
    this.routeSubscription = this.route.queryParams.subscribe(params => {
      if (params['action'] === 'new') {
        this.openCreateModal();
        // Clean up the query parameter after processing
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { action: null },
          queryParamsHandling: 'merge',
          replaceUrl: true
        });
      }
    });
  }

  // Load active and paused opportunities
  loadOpportunities(): void {
    this.isLoading = true;
    this.opportunityService.getOpportunities().subscribe({
      next: data => {
        this.allOpportunities = data;
        this.filterOpportunities();
        this.isLoading = false;
      },
      error: err => {
        console.error('Failed to load opportunities', err);
        this.isLoading = false;
        // Optionally, set a general error message for the user
      }
    });
  }

  // Load deleted opportunities for the 'Deleted' tab
  loadDeletedOpportunities(): void {
    this.isLoadingDeleted = true;
    this.opportunityService.getDeletedOpportunities().subscribe({
      next: data => {
        this.deletedOpportunities = data;
        // Re-filter only if the deleted tab is currently active
        if (this.activeTab === 'Deleted') {
            this.filterOpportunities();
        }
        this.isLoadingDeleted = false;
      },
      error: err => {
        console.error('Failed to load deleted opportunities', err);
        this.isLoadingDeleted = false;
        // Optionally, set a general error message for the user
      }
    });
  }

  selectTab(tab: 'All' | 'Active' | 'Paused' | 'Deleted'): void {
    this.activeTab = tab;
    // Reset search term when switching tabs for a clean view
    this.searchTerm = ''; 
    this.filterOpportunities();
  }

  // Primary logic for filtering and searching
  filterOpportunities(): void {
    let opportunities: Opportunity[];

    // 1. Determine the base set of opportunities
    if (this.activeTab === 'Deleted') {
      opportunities = this.deletedOpportunities;
    } else {
      opportunities = this.allOpportunities;
    }

    // 2. Filter by status (if not 'All' or 'Deleted')
    if (this.activeTab !== 'All' && this.activeTab !== 'Deleted') {
      opportunities = opportunities.filter(
        // Ensure comparison is safe, although status should be 'active'/'paused'
        opp => opp.status === this.activeTab.toLowerCase() as 'active' | 'paused'
      );
    }

    // 3. Filter by search term
    if (this.searchTerm && this.searchTerm.trim() !== '') {
      const lowerTerm = this.searchTerm.toLowerCase();
      opportunities = opportunities.filter(
        opp =>
          // ✅ UPDATED: title -> opportunityTitle
          opp.opportunityTitle.toLowerCase().includes(lowerTerm) ||
          opp.description.toLowerCase().includes(lowerTerm) ||
          opp.location.toLowerCase().includes(lowerTerm)
      );
    }

    // 4. Filter by work type (filter modal)
    if (this.activeFilters.locationType) {
      opportunities = opportunities.filter(
          // ✅ UPDATED: locationType -> workType
        opp => opp.workType === this.activeFilters.locationType
      );
    }

    // 5. Filter by required skills (filter modal)
    if (this.activeFilters.skills && this.activeFilters.skills.trim() !== '') {
      const lowerSkills = this.activeFilters.skills.toLowerCase();
      opportunities = opportunities.filter(opp =>
        // ✅ UPDATED: skillsRequired -> requiredSkills
        opp.requiredSkills.some(skill =>
          skill.toLowerCase().includes(lowerSkills)
        )
      );
    }

    this.filteredOpportunities = opportunities;
  }

  // --- MODAL & FORM LOGIC ---

  openCreateModal(): void {
    this.isEditMode = false;
    this.currentOpportunity = {
      // Set default start date to today's date in YYYY-MM-DD format
      startDate: new Date().toISOString().split('T')[0]
    };
    this.toggleModal();
  }

  openEditModal(opportunity: Opportunity): void {
    this.isEditMode = true;
    // Map API schema to form fields for editing
    this.currentOpportunity = {
      ...opportunity,
      // ✅ UPDATED: Map from new schema fields for the form
      title: opportunity.opportunityTitle,
      skills: opportunity.requiredSkills.join(', '), // Convert array to comma-separated string for form
      workType: opportunity.workType,
      startDate: new Date(opportunity.startDate).toISOString().split('T')[0],
      endDate: opportunity.endDate
        ? new Date(opportunity.endDate).toISOString().split('T')[0]
        : undefined // Use undefined instead of null for optional fields in form model
    };
    this.toggleModal();
  }

  saveOpportunity(): void {
    // Basic form validation check
    if (this.oppForm.invalid) {
      Object.keys(this.oppForm.controls).forEach(field => {
        const control = this.oppForm.controls[field];
        control.markAsTouched({ onlySelf: true });
      });
      return;
    }

    this.submissionStatus = 'submitting';
    this.feedbackMessage = '';
    const formData = this.oppForm.value;
    
    // The service/controller should handle mapping 'title', 'skills' (string), and 'workType'
    // back to the schema fields ('opportunityTitle', 'requiredSkills' (array), 'workType').
    const apiCall = this.isEditMode
      ? this.opportunityService.updateOpportunity(this.currentOpportunity._id!, formData)
      : this.opportunityService.createOpportunity(formData);

    apiCall.subscribe({
      next: savedOpportunity => {
        this.submissionStatus = 'success';
        this.feedbackMessage = `Opportunity ${this.isEditMode ? 'updated' : 'created'} successfully!`;
        // Reload all data after successful save
        this.loadOpportunities();
        this.loadDeletedOpportunities(); 
        setTimeout(() => this.toggleModal(), 1500); // Close modal after short delay
      },
      error: err => {
        console.error(`Failed to ${this.isEditMode ? 'update' : 'create'} opportunity`, err);
        this.submissionStatus = 'error';
        // Provide helpful error message
        this.feedbackMessage = err.error?.message || 'A network error occurred. Please try again.';
      }
    });
  }

  // --- BUTTON ACTION METHODS ---

  toggleStatus(opportunity: Opportunity): void {
    const newStatus = opportunity.status === 'active' ? 'paused' : 'active';
    
    this.opportunityService.updateOpportunity(opportunity._id, { status: newStatus }).subscribe({
      next: (updatedOpp: Opportunity) => {
        // Find and update the specific opportunity in the local array
        const index = this.allOpportunities.findIndex(o => o._id === updatedOpp._id);
        if (index > -1) {
          // Update status and history locally with the response data
          this.allOpportunities[index] = updatedOpp; // Replace with the full updated object
          this.filterOpportunities(); // Re-run filter to update the view
        }
      },
      error: err => console.error('Failed to update status', err)
    });
  }

  onDelete(id: string): void {
    if (confirm('Are you sure you want to delete this opportunity? It will be moved to the trash for 30 days.')) {
      this.opportunityService.deleteOpportunity(id).subscribe({
        next: () => {
          // Reload both lists as an opportunity moved from one to the other
          this.loadOpportunities();
          this.loadDeletedOpportunities();
        },
        error: err => console.error('Failed to delete opportunity', err)
      });
    }
  }

  onRecover(id: string): void {
    this.opportunityService.recoverOpportunity(id).subscribe({
      next: () => {
        // Reload both lists as an opportunity moved from one to the other
        this.loadOpportunities();
        this.loadDeletedOpportunities();
      },
      error: err => console.error('Failed to recover opportunity', err)
    });
  }

  // --- GETTERS (Count opportunities efficiently) ---

  get a_count(): number {
    return this.allOpportunities.filter(opp => opp.status === 'active').length;
  }
  get p_count(): number {
    return this.allOpportunities.filter(opp => opp.status === 'paused').length;
  }
  get d_count(): number {
    return this.deletedOpportunities.length;
  }

  // --- MODALS ---

  toggleModal(): void {
    this.isModalOpen = !this.isModalOpen;
    if (!this.isModalOpen) {
      this.isEditMode = false;
      this.submissionStatus = 'idle';
      this.feedbackMessage = '';
      this.currentOpportunity = {};
      this.oppForm?.resetForm();
    }
  }

  toggleFilterModal(): void {
    this.isFilterModalOpen = !this.isFilterModalOpen;
  }

  applyFilters(): void {
    this.activeFilters = {
      // ✅ UPDATED: locationType -> workType
      locationType: this.filterForm.value.locationType || null,
      skills: this.filterForm.value.skills || null
    };
    this.filterOpportunities();
    this.toggleFilterModal();
  }

  clearFilters(): void {
    this.activeFilters = { locationType: null, skills: null };
    this.filterForm?.resetForm();
    this.filterOpportunities();
    this.toggleFilterModal();
  }
  
  // Clean up subscription when the component is destroyed
  ngOnDestroy(): void {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
  }
}