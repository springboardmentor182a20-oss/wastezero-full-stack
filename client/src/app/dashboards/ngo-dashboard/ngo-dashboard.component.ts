import { Component, OnDestroy, signal, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

// Assuming 'Sidebar' and 'Notifications' are standalone components available in the path.
import { Sidebar } from './components/sidebar/sidebar';

/**
 * Main application dashboard component for an NGO.
 * Manages the layout, routing, and global UI states like the notification panel.
 * Uses Signals for efficient and modern state management.
 */
@Component({
  selector: 'app-ngo-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    Sidebar,
  ],
  // Reverting to external files as requested by the user
  templateUrl: './ngo-dashboard.component.html',
  styleUrls: ['./ngo-dashboard.component.css'],
 // Use OnPush for better performance
})
export class NgoDashboardComponent implements OnDestroy {


  /**
   * Lifecycle hook: Clean up any global side effects upon component destruction.
   * Ensures body scrolling is re-enabled if the user navigates away while the panel is open,
   * preventing side-effects on other routes.
   */
  ngOnDestroy(): void {
    // Crucial cleanup: always restore body overflow on component destruction
    document.body.style.overflow = '';
  }
}
