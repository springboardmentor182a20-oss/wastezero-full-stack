// client/src/app/dashboards/volunteer-dashboard/components/explore-opportunities/explore-opportunities.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Opportunity } from '../../../ngo-dashboard/components/opportunities/opportunity.model';
import { OpportunityService } from '../../../../services/opportunity.service';
import { ApplicationService } from '../../../../services/application.service';

import { catchError, throwError, tap, finalize } from 'rxjs';

@Component({
  selector: 'app-explore-opportunities',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
  templateUrl: './explore-opportunities.html',
  styleUrls: ['./explore-opportunities.css'],
})
export class ExploreOpportunities implements OnInit {
  
  // --- State for Data and UI ---
  allOpportunities: Opportunity[] = []; 
  displayedOpportunities: Opportunity[] = []; 
  activeTab: 'all' | 'recommended' | 'saved' = 'all';
  isLoading = true;
  error: string | null = null;

  // --- State for Search and Filters ---
  searchTerm: string = '';
  // Filter values: 'all', 'remote', or 'on-site' (includes hybrid)
  filterLocation: 'all' | 'remote' | 'on-site' = 'all'; 
  showFilters = false; 

  // --- State for "Apply" button status (to prevent double application) ---
  applyStatus: {
    [opportunityId: string]: 'idle' | 'applying' | 'error';
  } = {};

  // --- State for "Save" functionality status (to handle concurrent saves/unsaves) ---
  savedOpportunityIds: Set<string> = new Set();
  saveStatus: { [opportunityId: string]: 'idle' | 'saving' } = {};

  // --- State for "Applied" opportunities (to filter them out) ---
  appliedOpportunityIds: Set<string> = new Set();

  constructor(
    private opportunityService: OpportunityService,
    private applicationService: ApplicationService
  ) {}

  /**
   * Initializes the component by loading all necessary data: opportunities,
   * saved opportunity IDs, and applied opportunity IDs.
   */
  ngOnInit(): void {
    this.loadOpportunities();
    this.loadSavedOpportunities();
    this.loadAppliedOpportunityIds();
  }

  /**
   * Fetches the master list of all opportunities from the backend.
   * Handles loading state and error reporting.
   */
  loadOpportunities(): void {
    this.isLoading = true;
    this.error = null;

    this.opportunityService.getOpportunities().subscribe({
      next: (data) => {
        this.allOpportunities = data;
        
        // Initialize status maps for all opportunities
        this.applyStatus = {};
        this.saveStatus = {};
        data.forEach((opp) => {
          this.applyStatus[opp._id] = 'idle';
          this.saveStatus[opp._id] = 'idle';
        });

        this.filterAndDisplayOpportunities(); // Apply initial filters
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to fetch opportunities:', err);
        this.error = 'Could not load opportunities. Please try again later.';
        this.isLoading = false;
      },
    });
  }

  /**
   * Fetches the list of opportunity IDs the current user has saved.
   */
  loadSavedOpportunities(): void {
    this.applicationService.getSavedOpportunityIds().subscribe({
      next: (ids) => {
        this.savedOpportunityIds = new Set(ids);
        // Re-filter to correctly show the 'saved' tab if it's active
        this.filterAndDisplayOpportunities(); 
      },
      error: (err) => {
        console.error('Failed to load saved opportunities:', err);
        // Non-critical error, do not block display but log it
      }
    });
  }

  /**
   * Fetches the list of opportunity IDs the current user has already applied to.
   */
  loadAppliedOpportunityIds(): void {
    this.applicationService.getVolunteerApplicationIds().subscribe({
      next: (ids) => {
        this.appliedOpportunityIds = new Set(ids);
        // Re-filter to exclude applied opportunities
        this.filterAndDisplayOpportunities(); 
      },
      error: (err) => {
        console.error('Failed to load applied opportunities:', err);
        // Non-critical error, do not block display but log it
      }
    });
  }


  /**
   * Toggles the filter panel visibility.
   */
  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  /**
   * Sets the active tab and triggers the filtering process.
   * @param tab The tab to select ('all', 'recommended', or 'saved').
   */
  selectTab(tab: 'all' | 'recommended' | 'saved'): void {
    this.activeTab = tab;
    this.filterAndDisplayOpportunities();
  }

  /**
   * Main logic for filtering and displaying opportunities based on:
   * 1. Exclusion of already applied opportunities.
   * 2. Search term.
   * 3. Location filter (remote/on-site).
   * 4. Active tab ('all', 'recommended', or 'saved').
   */
  filterAndDisplayOpportunities(): void {
    // 1. Start with master list
    let filtered = this.allOpportunities;

    // 2. Filter out applied opportunities
    filtered = filtered.filter(opp => !this.appliedOpportunityIds.has(opp._id));

    // 3. Apply Search
    filtered = filtered.filter((opp) => {
      const term = this.searchTerm.toLowerCase();
      return (
        opp.opportunityTitle.toLowerCase().includes(term) ||
        opp.ngoId?.ngoName?.toLowerCase().includes(term) ||
        opp.description.toLowerCase().includes(term)
      );
    });

    // 4. Apply Location Filter (checking workType: 'remote', 'on-site', or 'hybrid')
    if (this.filterLocation !== 'all') {
      if (this.filterLocation === 'remote') {
        filtered = filtered.filter((opp) => opp.workType === 'remote');
      } else if (this.filterLocation === 'on-site') {
        // 'on-site' filter shows both 'on-site' and 'hybrid' opportunities
        filtered = filtered.filter((opp) => opp.workType === 'on-site' || opp.workType === 'hybrid');
      }
    }

    // 5. Apply Active Tab filter
    switch (this.activeTab) {
      case 'recommended':
        // TODO: Implement recommendation logic here based on user skills/profile
        this.displayedOpportunities = []; 
        break;
      case 'saved':
        this.displayedOpportunities = filtered.filter((opp) =>
          this.isSaved(opp._id)
        );
        break;
      case 'all':
      default:
        this.displayedOpportunities = filtered;
        break;
    }
  }

  /**
   * Submits an application for a specific opportunity.
   * Includes optimistic UI update and robust error handling for application status.
   * @param opportunityId The ID of the opportunity to apply for.
   */
  applyForOpportunity(opportunityId: string): void {
    console.log(`Applying for opportunity with ID: ${opportunityId}`);
    this.applyStatus[opportunityId] = 'applying';

    // Placeholder motivation text for the API call
    const motivation = "I'm very passionate about this cause and would love to help!";

    this.applicationService
      .applyToOpportunity(opportunityId, motivation)
      .pipe(
        catchError((err) => {
          console.error('Application failed', err);
          this.applyStatus[opportunityId] = 'error';
          
          // Special handling for "already applied" error
          if (err.error?.message === 'You have already applied') {
            this.appliedOpportunityIds.add(opportunityId);
            this.filterAndDisplayOpportunities(); // Remove from display
          }
          return throwError(() => err); // Re-throw the error
        })
      )
      .subscribe({
        next: (response) => {
          console.log('Application successful', response);
          this.appliedOpportunityIds.add(opportunityId);
          this.filterAndDisplayOpportunities(); // Remove from display
        },
        // Complete block is often omitted when using `catchError` and `finalize`
      });
  }

  /**
   * Toggles the "saved" state for an opportunity (save or unsave).
   * Prevents multiple concurrent API calls for the same save/unsave action.
   * @param opportunityId The ID of the opportunity to toggle save status for.
   */
  toggleSaveOpportunity(opportunityId: string): void {
    // Prevent action if an operation is already in progress
    if (this.saveStatus[opportunityId] === 'saving') {
      return; 
    }
    this.saveStatus[opportunityId] = 'saving';

    const wasSaved = this.isSaved(opportunityId);
    
    // Determine the correct API call
    const aPIcall = wasSaved
      ? this.applicationService.unsaveOpportunity(opportunityId)
      : this.applicationService.saveOpportunity(opportunityId);
    
    // Optimistically update the UI set before the API call
    if (wasSaved) {
      this.savedOpportunityIds.delete(opportunityId);
    } else {
      this.savedOpportunityIds.add(opportunityId);
    }

    aPIcall
      .pipe(
        // The tap is now only for logging/side-effects, as the optimistic update is before the call
        tap(() => {
          console.log(`Opportunity ${opportunityId} ${wasSaved ? 'unsaved' : 'saved'} successfully.`);
        }),
        finalize(() => {
          this.saveStatus[opportunityId] = 'idle';
          // If in the saved tab, re-filter to update the list instantly
          if (this.activeTab === 'saved') {
            this.filterAndDisplayOpportunities();
          }
        }),
        catchError((err) => {
          console.error('Failed to update save status', err);
          // Revert the optimistic update on error
          if (wasSaved) this.savedOpportunityIds.add(opportunityId);
          else this.savedOpportunityIds.delete(opportunityId);
          // Re-filter just in case the active tab was 'saved' and the revert changes the list
          this.filterAndDisplayOpportunities();
          return throwError(() => err);
        })
      )
      .subscribe();
  }

  // --- Helper Methods ---

  /**
   * Checks if an opportunity is currently saved by the user.
   * @param opportunityId The ID of the opportunity.
   * @returns True if saved, false otherwise.
   */
  isSaved(opportunityId: string): boolean {
    return this.savedOpportunityIds.has(opportunityId);
  }

  /**
   * Calculates the dynamic count for each tab, respecting current search and filters.
   * @param tab The tab type ('all', 'recommended', or 'saved').
   * @returns The count of opportunities for that tab.
   */
  getTabCount(tab: 'all' | 'recommended' | 'saved'): number {
    // Start by filtering out applied opportunities from the master list
    const baseList = this.allOpportunities.filter(opp => !this.appliedOpportunityIds.has(opp._id));

    // Function to apply search/location filter to any list
    const applyFilters = (list: Opportunity[]) => {
      return list.filter(opp => {
        const term = this.searchTerm.toLowerCase();
        
        // Check for search match in title, NGO name, or description
        const matchesSearch = opp.opportunityTitle.toLowerCase().includes(term) ||
                              opp.ngoId?.ngoName?.toLowerCase().includes(term) ||
                              opp.description.toLowerCase().includes(term); // Added description check for completeness
        
        let matchesLocation = true;
        // Apply location filter logic
        if (this.filterLocation === 'remote') matchesLocation = opp.workType === 'remote';
        if (this.filterLocation === 'on-site') matchesLocation = opp.workType === 'on-site' || opp.workType === 'hybrid';
        
        return matchesSearch && matchesLocation;
      });
    };
    
    const filteredList = applyFilters(baseList);

    switch (tab) {
      case 'all':
        return filteredList.length;
      case 'recommended':
        return 0; // TODO: Implement logic for recommended count
      case 'saved':
        return filteredList.filter(opp => this.isSaved(opp._id)).length;
    }
  }


  /**
   * Returns the appropriate CSS class for an NGO type tag.
   * @param tag The NGO type string.
   * @returns The CSS class string.
   */
  getTagClass(tag: string | undefined): string {
    if (!tag) {
      return 'tag-default';
    }
    const lowerTag = tag.toLowerCase();
    if (lowerTag.includes('environment') || lowerTag.includes('green') || lowerTag.includes('sustainability')) {
      return 'tag-environment';
    }
    if (lowerTag.includes('education') || lowerTag.includes('mentor') || lowerTag.includes('literacy')) {
      return 'tag-education';
    }
    if (lowerTag.includes('food') || lowerTag.includes('hunger') || lowerTag.includes('relief')) {
      return 'tag-hunger-relief';
    }
    return 'tag-default';
  }
}