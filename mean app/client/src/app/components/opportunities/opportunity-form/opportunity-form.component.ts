import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { OpportunityService, Opportunity } from '../../../services/opportunity.service';

@Component({
  selector: 'app-opportunity-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container p-4">
      <h2 class="text-2xl mb-6">Create New Opportunity</h2>
      <p>Fill in the details and click Create.</p>
      
      <form (ngSubmit)="onSubmit()" #form="ngForm" class="space-y-4">
        <div class="form-group">
          <label for="title">Title</label>
          <input type="text" id="title" name="title" [(ngModel)]="opportunity.title" required
                 class="w-full p-2 border rounded">
        </div>
        
        <div class="form-group">
          <label for="description">Description</label>
          <textarea id="description" name="description" [(ngModel)]="opportunity.description" required
                    class="w-full p-2 border rounded" rows="4"></textarea>
        </div>
        
        <div class="form-group">
          <label for="skills">Required skills (comma separated)</label>
     <input type="text" id="skills" name="skills" [(ngModel)]="requirementsInput"
       class="w-full p-2 border rounded">
        </div>
        
   <div class="form-group">
     <label for="organization">Organization</label>
     <input type="text" id="organization" name="organization" [(ngModel)]="organization" required
       class="w-full p-2 border rounded">
   </div>
        
   <div class="form-group">
     <label for="deadline">Deadline</label>
     <input type="date" id="deadline" name="deadline" [(ngModel)]="deadline" required
       class="w-full p-2 border rounded">
   </div>

   <div class="form-group">
     <label for="category">Category</label>
     <input type="text" id="category" name="category" [(ngModel)]="category" required
       class="w-full p-2 border rounded">
   </div>

   <div class="form-group">
     <label for="volunteersNeeded">Volunteers needed</label>
     <input type="number" id="volunteersNeeded" name="volunteersNeeded" [(ngModel)]="volunteersNeeded" min="0"
       class="w-full p-2 border rounded">
   </div>
        
        <div class="form-group">
          <label for="location">Location</label>
          <input type="text" id="location" name="location" [(ngModel)]="opportunity.location" required
                 class="w-full p-2 border rounded">
        </div>
        
        <div class="form-group">
          <label for="duration">Duration</label>
          <input type="text" id="duration" name="duration" [(ngModel)]="opportunity.duration" required
                 class="w-full p-2 border rounded">
        </div>
        
        <div class="button-group mt-6">
          <button type="button" class="btn btn-secondary" (click)="cancel()">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="loading">{{ loading ? 'Creating...' : 'Create' }}</button>
        </div>
        
        <div *ngIf="message" style="margin-top:1rem;color:green">{{ message }}</div>
        <div *ngIf="error" style="margin-top:1rem;color:red">{{ error }}</div>
      </form>
    </div>
  `,
  styles: [`
    .container { max-width: 600px; margin: 0 auto; }
    .form-group { margin-bottom: 1rem; }
    label { display: block; margin-bottom: 0.5rem; font-weight: 500; }
    input, textarea { width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; }
    .button-group { display: flex; gap: 1rem; justify-content: flex-end; }
    .btn {
      padding: 0.5rem 2rem;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 500;
    }
    .btn-primary {
      background-color: #007bff;
      color: white;
    }
    .btn-primary:hover {
      background-color: #0056b3;
    }
    .btn-secondary {
      background-color: #6c757d;
      color: white;
    }
    .btn-secondary:hover {
      background-color: #5a6268;
    }
  `]
})
export class OpportunityFormComponent implements OnInit {
  opportunity: Opportunity = {
    title: '',
    description: '',
    location: '',
    duration: '',
    tags: []
  };
  // new fields to match server model
  requirementsInput: string = '';
  organization: string = '';
  deadline: string = '';
  category: string = '';
  volunteersNeeded: number | null = null;

  // UI state
  message: string = '';
  error: string = '';
  loading: boolean = false;

  constructor(
    private router: Router,
    private svc: OpportunityService
  ) {}

  ngOnInit() {}

  onSubmit() {
    this.error = '';
    this.message = '';

    // Build payload that matches server Opportunity model
    const requirements = this.requirementsInput
      ? this.requirementsInput.split(',').map(s => s.trim()).filter(s => s)
      : [];

    const payload: any = {
      title: this.opportunity.title,
      description: this.opportunity.description,
      organization: this.organization,
      location: this.opportunity.location,
      requirements,
      deadline: this.deadline ? new Date(this.deadline) : undefined,
      category: this.category,
      volunteersNeeded: this.volunteersNeeded || 0,
      // optional defaults
      status: 'active'
    };

    this.loading = true;
    this.svc.create(payload).subscribe({
      next: (res) => {
        this.loading = false;
        this.message = res && res.message ? res.message : 'Opportunity created';
        // navigate to list after short delay so user can see message
        setTimeout(() => this.router.navigate(['/opportunities']), 700);
      },
      error: (err) => {
        this.loading = false;
        console.error('Create failed', err);
        // try to extract server message
        this.error = err?.error?.message || err?.message || 'Failed to create opportunity';
      }
    });
  }

  cancel() {
    this.router.navigate(['/opportunities']);
  }
}
