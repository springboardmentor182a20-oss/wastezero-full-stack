// Import necessary Angular core modules
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * HelpSupport Component
 *
 * This component displays a "coming soon" page for the Help & Support section.
 * It is a standalone component, meaning it manages its own dependencies.
 */
@Component({
  selector: 'app-help-support', // The custom HTML tag for this component
  standalone: true, // Declares this as a standalone component
  imports: [CommonModule], // Imports common directives (like *ngIf, *ngFor)
  templateUrl: './help-support.html', // Links to the external HTML template
  styleUrls: ['./help-support.css'], // Links to the external CSS file
})
export class HelpSupport {
  /**
   * Component constructor.
   * Currently, no dependencies are injected or logic executed.
   * Error handling for data fetching would be implemented here
   * or in a dedicated service if this component had dynamic content.
   */
  constructor() {
    // Initialization logic (if any) would go here.
  }

  // As this is a static "coming soon" page,
  // there are no methods, lifecycle hooks (like ngOnInit),
  // or error handling logic required at this time.
}
