import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * A standalone component to display a "Coming Soon" placeholder
 * for the View Certificates feature.
 */
@Component({
  selector: 'app-view-certificates', // The custom element tag for this component
  standalone: true, // Indicates this is a standalone component
  imports: [CommonModule], // Imports necessary Angular modules
  templateUrl: './view-certificates.html', // Links to the HTML template
  styleUrls: ['./view-certificates.css'], // Links to the component-specific styles
})
export class ViewCertificates {
  // This component currently has no business logic.
  // Future logic (e.g., fetching certificates) would go here.
}
