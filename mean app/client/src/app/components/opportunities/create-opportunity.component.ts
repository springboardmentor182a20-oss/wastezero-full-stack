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
  organization = '';
  deadline = '';
  category = '';
  volunteersNeeded: number | null = null;
  // UI state
  loading = false;
  showValidationError = false;
  showSuccessPopup = false;

  constructor(private router: Router, private service: OpportunityService) {}

  save() {
    // Reset validation state
    this.showValidationError = false;
    
    // Check if all required fields are filled
    if (!this.title || !this.description || !this.organization || 
        !this.location || !this.deadline || !this.category || !this.volunteersNeeded) {
      this.showValidationError = true;
      return;
    }

    try {
      const payload = {
        title: this.title.trim(),
        description: this.description.trim(),
        organization: this.organization.trim(),
        location: this.location.trim(),
        requirements: this.tags ? this.tags.split(',').map(s => s.trim()).filter(s => s) : [],
        deadline: this.deadline,
        category: this.category.trim(),
        volunteersNeeded: parseInt(this.volunteersNeeded.toString()),
        duration: this.duration,
        status: 'active'
      };

      console.log('Creating opportunity:', payload);
      this.loading = true;
      
      this.service.create(payload).subscribe({
        next: (response) => {
          console.log('Success:', response);
          this.loading = false;
          this.showValidationError = false;
          alert('Created successfully');
          this.router.navigate(['/opportunities']);
        },
        error: (error) => {
          console.error('Error creating opportunity:', error);
          this.loading = false;
          if (error.status === 0) {
            alert('Server is not responding. Please make sure the server is running.');
          } else {
            alert('Error creating opportunity: ' + (error.error?.message || error.message || 'Unknown error'));
          }
        }
      });
    } catch (err) {
      console.error('Error preparing payload:', err);
      alert('Error preparing data. Please check all fields are filled correctly.');
      this.loading = false;
    }
  }

  cancel() {
    this.router.navigate(['/opportunities']);
  }

  closePopup() {
    this.showSuccessPopup = false;
    this.router.navigate(['/opportunities']);
  }
}
