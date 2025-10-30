import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { OpportunityService } from '../../services/opportunity.service';

@Component({
  selector: 'app-create-opportunity',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create-opportunity.component.html',
  styleUrls: ['./create-opportunity.component.css']
})
export class CreateOpportunityComponent {
  title = '';
  description = '';
  tags = '';
  location = '';
  duration = '';

  constructor(private router: Router, private service: OpportunityService) {}

  save() {
    const payload = {
      title: this.title,
      description: this.description,
      tags: this.tags ? this.tags.split(',').map(s => s.trim()) : [],
      location: this.location,
      duration: this.duration,
      createdBy: 'Web UI'
    };
    this.service.create(payload).subscribe(() => this.router.navigate(['/opportunities']));
  }

  cancel() {
    this.router.navigate(['/opportunities']);
  }
}
