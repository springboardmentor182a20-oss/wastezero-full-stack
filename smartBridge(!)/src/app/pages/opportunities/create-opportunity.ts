import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-create-opportunity',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="create-opportunity-page">
      <button class="back-btn" (click)="onBack()">&lt; Back</button>
      <h1>Create New Opportunity</h1>
      <form class="opportunity-form">
        <label>Title</label>
        <input type="text" placeholder="e.g. Website Redesign" />
        <label>Description</label>
        <textarea placeholder="Provide details about the opportunity"></textarea>
        <label>Required Skills</label>
        <div class="skills-row">
          <input type="text" placeholder="e.g. Web Development" />
          <button type="button" class="add-btn">Add</button>
        </div>
        <div class="row">
          <div class="col">
            <label>Duration</label>
            <input type="text" placeholder="e.g. 2-3 weeks, Ongoing" />
          </div>
          <div class="col">
            <label>Location</label>
            <input type="text" placeholder="e.g. New York, NY, Remote" />
          </div>
        </div>
        <label>Status</label>
        <select>
          <option>Open</option>
          <option>Closed</option>
        </select>
        <div class="form-actions">
          <button type="button" class="cancel-btn" (click)="onBack()">Cancel</button>
          <button type="submit" class="create-btn">Create</button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .create-opportunity-page {
      background: #fff;
      border-radius: 12px;
      padding: 2rem;
      max-width: 700px;
      margin: 2rem auto;
      box-shadow: 0 2px 12px rgba(0,0,0,0.08);
    }
    .back-btn {
      background: none;
      border: none;
      color: #1b5e20;
      font-size: 1.1rem;
      margin-bottom: 1rem;
      cursor: pointer;
    }
    h1 {
      color: #1b5e20;
      margin-bottom: 1.5rem;
    }
    .opportunity-form label {
      display: block;
      margin-top: 1rem;
      font-weight: 500;
      color: #333;
    }
    .opportunity-form input, .opportunity-form textarea, .opportunity-form select {
      width: 100%;
      padding: 8px;
      margin-top: 0.5rem;
      border-radius: 6px;
      border: 1px solid #ccc;
      font-size: 1rem;
      margin-bottom: 0.5rem;
    }
    .skills-row {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }
    .add-btn {
      background: #007bff;
      color: #fff;
      border: none;
      border-radius: 6px;
      padding: 8px 16px;
      font-weight: 500;
      cursor: pointer;
    }
    .row {
      display: flex;
      gap: 1rem;
    }
    .col {
      flex: 1;
    }
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      margin-top: 2rem;
    }
    .cancel-btn {
      background: #f8f9fa;
      color: #333;
      border: 1px solid #ccc;
      border-radius: 6px;
      padding: 8px 16px;
      font-weight: 500;
      cursor: pointer;
    }
    .create-btn {
      background: #007bff;
      color: #fff;
      border: none;
      border-radius: 6px;
      padding: 8px 16px;
      font-weight: 500;
      cursor: pointer;
    }
  `]
})
export class CreateOpportunityComponent {
  onBack() {
    history.back();
  }
}
