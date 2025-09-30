import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-opportunities',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="opportunities-page">
      <h1>Your Opportunities</h1>
      <p>Manage your volunteering opportunities</p>
      <button class="create-btn" (click)="onCreateOpportunity()">Create New Opportunity</button>
      <div class="opportunity-list">
        <div class="opportunity-card">
          <h2>Website Redesign for Local Shelter</h2>
          <span>NGO ID: 2</span>
          <p>Help us redesign our website to improve our online presence and reach more potential adopters.</p>
          <div class="tags">
            <span class="tag">Web Development</span>
            <span class="tag">UI/UX Design</span>
          </div>
          <div class="details">
            <span>New York, NY</span>
            <span>2-3 weeks</span>
          </div>
          <a href="#" (click)="showDetails('Website Redesign for Local Shelter', 'Help us redesign our website to improve our online presence and reach more potential adopters.', ['Web Development', 'UI/UX Design'], 'New York, NY', '2-3 weeks')">View details</a>
          <button class="edit-btn" (click)="openEdit('Website Redesign for Local Shelter', 'Help us redesign our website to improve our online presence and reach more potential adopters.', ['Web Development', 'UI/UX Design'], 'New York, NY', '2-3 weeks', 'Open')">Edit</button>
        </div>
        <div class="opportunity-card">
          <h2>Translation of Educational Materials</h2>
          <span>NGO ID: 2</span>
          <p>Translate educational materials from English to Spanish, French, or Arabic to support our global literacy programs.</p>
          <div class="tags">
            <span class="tag">Translation</span>
            <span class="tag">Language Skills</span>
          </div>
          <div class="details">
            <span>Remote</span>
            <span>Ongoing</span>
          </div>
          <a href="#" (click)="showDetails('Translation of Educational Materials', 'Translate educational materials from English to Spanish, French, or Arabic to support our global literacy programs.', ['Translation', 'Language Skills'], 'Remote', 'Ongoing')">View details</a>
          <button class="edit-btn" (click)="openEdit('Translation of Educational Materials', 'Translate educational materials from English to Spanish, French, or Arabic to support our global literacy programs.', ['Translation', 'Language Skills'], 'Remote', 'Ongoing', 'Open')">Edit</button>
        </div>
        <div class="opportunity-card">
          <h2>Fundraising Gala Event Coordinator</h2>
          <span>NGO ID: 2</span>
          <p>Help plan and coordinate our annual fundraising gala to support children's medical research.</p>
          <div class="tags">
            <span class="tag">Event Planning</span>
            <span class="tag">Marketing</span>
          </div>
          <div class="details">
            <span>Chicago, IL</span>
            <span>3 months</span>
          </div>
          <a href="#" (click)="showDetails('Fundraising Gala Event Coordinator', 'Help plan and coordinate our annual fundraising gala to support children\\'s medical research.', ['Event Planning', 'Marketing'], 'Chicago, IL', '3 months')">View details</a>
          <button class="edit-btn" (click)="openEdit('Fundraising Gala Event Coordinator', 'Help plan and coordinate our annual fundraising gala to support children\\'s medical research.', ['Event Planning', 'Marketing'], 'Chicago, IL', '3 months', 'Open')">Edit</button>
    </div>
    <div *ngIf="detailsOpen" class="details-modal">
      <div class="details-content">
        <button class="close-btn" (click)="detailsOpen=false">&times;</button>
        <h2>{{ details.title }}</h2>
        <p>{{ details.description }}</p>
        <div class="tags">
          <span class="tag" *ngFor="let tag of details.tags">{{ tag }}</span>
        </div>
        <div class="details">
          <span>{{ details.location }}</span>
          <span>{{ details.duration }}</span>
        </div>
      </div>
    </div>
    <div *ngIf="editOpen" class="edit-modal">
      <div class="edit-content">
        <button class="close-btn" (click)="editOpen=false">&times;</button>
        <h1>Edit Opportunity</h1>
        <form class="opportunity-form" (ngSubmit)="saveEdit()">
          <label>Title</label>
          <input type="text" [(ngModel)]="editDetails.title" name="title" />
          <label>Description</label>
          <textarea [(ngModel)]="editDetails.description" name="description"></textarea>
          <label>Required Skills</label>
          <div class="skills-row">
            <input type="text" [(ngModel)]="newSkill" name="newSkill" placeholder="e.g. Web Development" />
            <button type="button" class="add-btn" (click)="addSkill()">Add</button>
          </div>
          <div class="tags">
            <span class="tag" *ngFor="let tag of editDetails.tags; let i = index">
              {{ tag }} <button type="button" (click)="removeSkill(i)">&times;</button>
            </span>
          </div>
          <div class="row">
            <div class="col">
              <label>Duration</label>
              <input type="text" [(ngModel)]="editDetails.duration" name="duration" />
            </div>
            <div class="col">
              <label>Location</label>
              <input type="text" [(ngModel)]="editDetails.location" name="location" />
            </div>
          </div>
          <label>Status</label>
          <select [(ngModel)]="editDetails.status" name="status">
            <option>Open</option>
            <option>Closed</option>
          </select>
          <div class="form-actions">
            <button type="button" class="cancel-btn" (click)="editOpen=false">Cancel</button>
            <button type="submit" class="create-btn">Save</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .details-modal, .edit-modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
    }
    .details-content, .edit-content {
      background: #fff;
      border-radius: 12px;
      padding: 2rem;
      min-width: 350px;
      max-width: 90vw;
      box-shadow: 0 2px 12px rgba(0,0,0,0.15);
      position: relative;
    }
    .close-btn {
      position: absolute;
      top: 1rem;
      right: 1rem;
      background: none;
      border: none;
      font-size: 2rem;
      color: #333;
      cursor: pointer;
    }
    .opportunities-page {
      padding: 2rem;
      background: #f8f9fa;
      min-height: 100vh;
    }
    h1 {
      color: #1b5e20;
      margin-bottom: 0.5rem;
    }
    .create-btn {
      background: #007bff;
      color: #fff;
      border: none;
      border-radius: 6px;
      padding: 8px 16px;
      font-weight: 500;
      margin-bottom: 1.5rem;
      float: right;
    }
    .opportunity-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .opportunity-card {
      background: #fff;
      border-radius: 10px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      padding: 1.5rem;
      position: relative;
    }
    .tags {
      margin: 0.5rem 0;
    }
    .tag {
      background: #e3fcec;
      color: #1b5e20;
      border-radius: 4px;
      padding: 4px 10px;
      margin-right: 8px;
      font-size: 0.95rem;
      font-weight: 500;
    }
    .details {
      color: #666;
      font-size: 0.95rem;
      margin-bottom: 0.5rem;
    }
    .edit-btn {
      background: #f8f9fa;
      color: #007bff;
      border: 1px solid #007bff;
      border-radius: 6px;
      padding: 6px 14px;
      font-weight: 500;
      position: absolute;
      right: 1.5rem;
      bottom: 1.5rem;
    }
  `]
})
export class OpportunitiesComponent {
  constructor(private router: Router) {}
  onCreateOpportunity() {
    this.router.navigate(['/opportunities/create']);
  }
  detailsOpen = false;
  details: { title: string; description: string; tags: string[]; location: string; duration: string } = {
    title: '', description: '', tags: [], location: '', duration: ''
  };
  showDetails(title: string, description: string, tags: string[], location: string, duration: string) {
    this.details = { title, description, tags, location, duration };
    this.detailsOpen = true;
  }
  editOpen = false;
  editDetails: { title: string; description: string; tags: string[]; location: string; duration: string; status: string } = {
    title: '', description: '', tags: [], location: '', duration: '', status: 'Open'
  };
  newSkill = '';
  openEdit(title: string, description: string, tags: string[], location: string, duration: string, status: string) {
    this.editDetails = { title, description, tags: [...tags], location, duration, status };
    this.editOpen = true;
    this.newSkill = '';
  }
  addSkill() {
    if (this.newSkill.trim()) {
      this.editDetails.tags.push(this.newSkill.trim());
      this.newSkill = '';
    }
  }
  removeSkill(i: number) {
    this.editDetails.tags.splice(i, 1);
  }
  saveEdit() {
    // TODO: Save changes to backend or update local data
    alert('Opportunity updated!');
    this.editOpen = false;
  }
}
