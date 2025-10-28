import { Component, OnDestroy, signal, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

// Assuming 'Sidebar' and 'Notifications' are standalone components available in the path.
import { Sidebar } from './components/sidebar/sidebar';
import { Notifications } from './components/notifications/notifications';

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
    Notifications
  ],
  // Reverting to external files as requested by the user
  templateUrl: './ngo-dashboard.component.html',
  styleUrls: ['./ngo-dashboard.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush, // Use OnPush for better performance
})
export class NgoDashboardComponent implements OnDestroy {

  /**
   * State signal to control the visibility of the notifications panel.
   * Uses a signal for robust and explicit state tracking.
   */
  readonly isNotificationsPanelOpen = signal<boolean>(false);

  /**
   * Toggles the visibility state of the notifications panel.
   * Also manages the body's scroll lock to create a true modal-like overlay experience.
   */
  toggleNotifications(): void {
    try {
      // Toggle the signal value
      this.isNotificationsPanelOpen.update(current => !current);
      const isOpen = this.isNotificationsPanelOpen();

      // UX Improvement: Prevent body scrolling when the panel is open
      // This is wrapped in a try/catch for robustness, although DOM access is usually safe.
      document.body.style.overflow = isOpen ? 'hidden' : '';

    } catch (error) {
      // Robust error handling for the state toggle
      console.error('NGO Dashboard: Failed to toggle notification panel state or body overflow:', error);
      // Fallback: Ensure the state is closed in case of failure to prevent UI lockup
      this.isNotificationsPanelOpen.set(false);
      document.body.style.overflow = '';
    }
  }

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
