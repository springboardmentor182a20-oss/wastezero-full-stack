import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-create-opportunity',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create-opportunity.html',
  styleUrls: ['./create-opportunity.css']
})
export class CreateOpportunityComponent {
  opportunity: {
    title: string;
    description: string;
    skills: string[];
    duration: string;
    location: string;
    status: string;
  } = {
    title: '',
    description: '',
    skills: [],
    duration: '',
    location: '',
    status: 'Open'
  };
  skillInput = '';
  isEdit = false;

  constructor(private router: Router) {
    // Prefill form if editing (navigated with state)
    const nav = this.router.getCurrentNavigation();
    if (nav?.extras.state && nav.extras.state['opportunity']) {
      this.opportunity = { ...nav.extras.state['opportunity'] };
      this.isEdit = true;
    }
  }

  addSkill() {
    if (this.skillInput.trim()) {
      this.opportunity.skills.push(this.skillInput.trim());
      this.skillInput = '';
    }
  }

  removeSkill(index: number) {
    this.opportunity.skills.splice(index, 1);
  }

  onBack() {
    this.router.navigate(['/opportunities']);
  }

  onSubmit() {
    // TODO: Save or update the opportunity (API call or local update)
    if (this.isEdit) {
      alert('Opportunity updated!');
    } else {
      alert('Opportunity created!');
    }
    this.router.navigate(['/opportunities']);
  }
}
