import { Component, EventEmitter, Input, Output, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.html',
  styleUrls: ['./notifications.css'],
  // Added OnPush change detection for performance optimization
  changeDetection: ChangeDetectionStrategy.OnPush 
})
export class Notifications {

  /**
   * Controls the visibility of the notification panel.
   * Passed in from a parent component.
   */
  @Input() isOpen = false;

  /**
   * Emits an event to notify the parent component
   * that the panel should be closed.
   */
  @Output() close = new EventEmitter<void>();

  /**
   * Listens for the 'Escape' key press on the document
   * to close the panel, improving keyboard accessibility.
   */
  @HostListener('document:keydown.escape', ['$event'])
  onKeydownHandler(event: Event): void {
    if (this.isOpen) {
      this.onClose();
    }
  }

  /**
   * Emits the 'close' event to the parent component.
   * Includes error handling in case the event emission fails.
   */
  onClose(): void {
    try {
      this.close.emit();
    } catch (error) {
      console.error('Error closing notifications panel:', error);
    }
  }
}
