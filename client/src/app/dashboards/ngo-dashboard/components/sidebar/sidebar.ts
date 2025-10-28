import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar implements OnInit, OnDestroy {
  
  /** The display name for the NGO. */
  ngoName: string = '';
  
  /** Tracks the loading state of the name fetch. */
  isLoading: boolean = false;
  
  /** Stores any error message from the fetch. */
  errorMessage: string = '';

  /** Emits an event to toggle the notifications panel in the parent component. */
  @Output() toggleNotifications = new EventEmitter<void>();

  /** Manages all active subscriptions to unsubscribe on component destruction. */
  private dataSubscription: Subscription = new Subscription();

  constructor(
    private readonly http: HttpClient, 
    private readonly router: Router
  ) {}

  /**
   * On component initialization, fetch the NGO's name.
   */
  ngOnInit(): void {
    this.fetchNgoName();
  }

  /**
   * Fetches the NGO name from the backend using the stored auth token.
   * Handles loading and error states.
   */
  fetchNgoName(): void {
    this.isLoading = true;
    this.errorMessage = '';
    const token = localStorage.getItem('token');

    if (!token) {
      this.errorMessage = 'No authentication token found.';
      console.error(this.errorMessage);
      this.isLoading = false;
      this.ngoName = 'NGO Dashboard'; // Provide a fallback
      return;
    }

    const request = this.http.get<{ ngoName: string }>('http://localhost:5000/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .subscribe({
      next: (res) => {
        this.ngoName = (res as any).name || 'NGO Dashboard'; // Fallback if name is null/empty
        this.isLoading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage = 'Failed to fetch NGO name.';
        console.error(this.errorMessage, err);
        this.ngoName = 'NGO Dashboard'; // Provide a fallback on error
        this.isLoading = false;
      }
    });

    // Add the subscription to the manager
    this.dataSubscription.add(request);
  }

  /**
   * Navigates to the new opportunity creation page.
   */
  navigateToNewOpportunity(): void {
    this.router.navigate(['/ngo/opportunities'], { queryParams: { action: 'new' } });
  }

  /**
   * Navigates to the settings page (for mobile button).
   */
  navigateToSettings(): void {
    this.router.navigate(['/ngo/settings']);
  }
  
  /**
   * Emits the event to the parent component to show notifications.
   */
  onNotificationsClick(): void {
    this.toggleNotifications.emit();
  }

  /**
   * Cleans up subscriptions when the component is destroyed to prevent memory leaks.
   */
  ngOnDestroy(): void {
    this.dataSubscription.unsubscribe();
  }
}