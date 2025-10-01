import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-opportunities',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './opportunities.html',
  styleUrls: ['./opportunities.css']
})
export class OpportunitiesComponent {
  constructor(private router: Router) {}

  // Example opportunity data (should be replaced with real data)
  opportunity = {
    title: 'Website Redesign for Local Shelter',
    description: 'Help us redesign our website to improve our online presence and reach more potential adopters.',
    skills: ['Web Development', 'UI/UX Design'],
    duration: '2-3 weeks',
    location: 'New York, NY',
    status: 'Open',
    createdAt: new Date('2025-09-25T10:00:00')
  };

  showDetails = false;

  onCreateNew() {
    this.router.navigate(['/opportunities/create']);
  }

  onViewDetails() {
    this.showDetails = true;
  }

  closeDetails() {
    this.showDetails = false;
  }

  onEdit() {
    this.router.navigate(['/opportunities/create'], { state: { opportunity: this.opportunity } });
  }
}
