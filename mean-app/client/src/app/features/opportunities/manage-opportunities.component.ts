import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

// Mock Data Interface
interface Opportunity {
  id: string;
  ngo_id: string;
  title: string;
  description: string;
  required_skills: string[];
  duration: string;
  location: string;
  status: 'open' | 'closed';
  applicationsCount?: number;
  createdAt: Date;
}

@Component({
  selector: 'app-manage-opportunities',
  templateUrl: './manage-opportunities.component.html',
  styleUrls: ['./manage-opportunities.component.scss']
})
export class ManageOpportunitiesComponent implements OnInit {
  opportunities: Opportunity[] = [];
  filteredOpportunities: Opportunity[] = [];
  activeTab: 'all' | 'open' | 'closed' = 'all';
  sortBy: string = 'all';
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  // Skill colors for consistent styling
  private skillColors: { [key: string]: string } = {
    'Web Development': '#DBEAFE',
    'UI/UX Design': '#FEE2E2',
    'Translation': '#F3E8FF',
    'Language Skills': '#FEF3C7',
    'Event Planning': '#D1FAE5',
    'Marketing': '#FCE7F3'
  };

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.loadOpportunities();
  }

  // Mock data function - Replace with actual API call
  fetchOpportunities(): Opportunity[] {
    return [
      {
        id: '1',
        ngo_id: 'ngo-1',
        title: 'Website Redesign for Local Shelter',
        description: 'Help us redesign our website to improve our online presence and reach more potential adopters.',
        required_skills: ['Web Development', 'UI/UX Design'],
        duration: '2-3 weeks',
        location: 'New York, NY',
        status: 'open',
        applicationsCount: 5,
        createdAt: new Date('2025-01-15')
      },
      {
        id: '2',
        ngo_id: 'ngo-1',
        title: 'Translation of Educational Materials',
        description: 'Translate educational materials from English to Spanish, French, or Arabic to support our global literacy programs.',
        required_skills: ['Translation', 'Language Skills'],
        duration: 'Ongoing',
        location: 'Remote',
        status: 'open',
        applicationsCount: 12,
        createdAt: new Date('2025-01-10')
      },
      {
        id: '3',
        ngo_id: 'ngo-1',
        title: 'Fundraising Gala Event Coordinator',
        description: 'Help plan and coordinate our annual fundraising gala to support children\'s medical research.',
        required_skills: ['Event Planning', 'Marketing'],
        duration: '3 months',
        location: 'Chicago, IL',
        status: 'open',
        applicationsCount: 3,
        createdAt: new Date('2025-01-05')
      }
    ];
  }

  loadOpportunities(): void {
    this.isLoading = true;
    
    // Simulate API call
    setTimeout(() => {
      this.opportunities = this.fetchOpportunities();
      this.applyFilters();
      this.isLoading = false;
    }, 500);
  }

  setActiveTab(tab: 'all' | 'open' | 'closed'): void {
    this.activeTab = tab;
    this.applyFilters();
  }

  getTabCount(tab: 'all' | 'open' | 'closed'): number {
    if (tab === 'all') {
      return this.opportunities.length;
    }
    return this.opportunities.filter(opp => opp.status === tab).length;
  }

  applyFilters(): void {
    let filtered = [...this.opportunities];

    // Apply tab filter
    if (this.activeTab !== 'all') {
      filtered = filtered.filter(opp => opp.status === this.activeTab);
    }

    this.filteredOpportunities = filtered;
    this.applySorting();
  }

  applySorting(): void {
    switch (this.sortBy) {
      case 'recent':
        this.filteredOpportunities.sort((a, b) => 
          b.createdAt.getTime() - a.createdAt.getTime()
        );
        break;
      case 'oldest':
        this.filteredOpportunities.sort((a, b) => 
          a.createdAt.getTime() - b.createdAt.getTime()
        );
        break;
      case 'applications':
        this.filteredOpportunities.sort((a, b) => 
          (b.applicationsCount || 0) - (a.applicationsCount || 0)
        );
        break;
      default:
        // Keep current order
        break;
    }
  }

  getSkillColor(skill: string): string {
    return this.skillColors[skill] || '#E5E7EB';
  }

  createNewOpportunity(): void {
    // Navigate to create opportunity page or open modal
    this.router.navigate(['/opportunities/create']);
  }

  viewDetails(opportunity: Opportunity): void {
    // Navigate to opportunity details or open modal
    console.log('View details:', opportunity);
  }

  editOpportunity(opportunity: Opportunity): void {
    // Navigate to edit page or open modal
    this.router.navigate(['/opportunities/edit', opportunity.id]);
  }
}
