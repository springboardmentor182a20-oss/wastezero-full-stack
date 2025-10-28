import { Component, OnInit, OnDestroy, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
import { UiService } from '../../../../services/ui.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Notifications } from '../notifications/notifications';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [
    CommonModule,
    Notifications, // Import the standalone notifications component
  ],
  templateUrl: './topbar.html',
  styleUrls: ['./topbar.css'],
})
export class TopBar implements OnInit, OnDestroy {
  /** User details for display in the top bar and profile menu. */
  public user = {
    initials: 'V',
    name: 'Volunteer',
    email: '',
  };

  /** Toggles the visibility of the profile dropdown menu. */
  public isProfileMenuOpen = false;

  /** Toggles the visibility of the notifications dropdown. */
  public isNotificationsOpen = false;

  /** Subject to manage subscription cleanup on component destruction. */
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private uiService: UiService,
    private router: Router,
    private elementRef: ElementRef
  ) {}

  /**
   * Listens for clicks on the document to close any open dropdowns
   * if the click occurs outside this component.
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const clickedInside = this.elementRef.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.isProfileMenuOpen = false;
      this.isNotificationsOpen = false; // Close notifications on outside click
    }
  }

  /**
   * On component initialization, fetch the user's profile data
   * to populate the top bar.
   */
  ngOnInit(): void {
    this.authService
      .getVolunteerProfile()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          if (data && data.firstName) {
            this.user.initials = this.getInitials(
              data.firstName,
              data.lastName
            );
            this.user.name = `${data.firstName} ${data.lastName || ''}`.trim();
            this.user.email = data.email || '';
          }
        },
        error: (err) => {
          console.error('Failed to fetch volunteer profile for top bar', err);
          // Handle error appropriately, e.g., show a default state
        },
      });
  }

  /**
   * Cleans up subscriptions when the component is destroyed
   * to prevent memory leaks.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Generates user initials from first and last names.
   */
  private getInitials(firstName: string, lastName: string): string {
    const fName = firstName || '';
    const lName = lastName || '';

    if (fName && lName) {
      return (fName[0] + lName[0]).toUpperCase();
    } else if (fName) {
      return fName.substring(0, 2).toUpperCase();
    }
    return 'V'; // Default fallback
  }

  /**
   * Toggles the profile menu open or closed.
   * Ensures the notification menu is closed.
   */
  toggleProfileMenu(event: Event): void {
    event.stopPropagation(); // Prevent document click listener
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
    this.isNotificationsOpen = false; // Close other menu
  }

  /**
   * Toggles the notifications menu open or closed.
   * Ensures the profile menu is closed.
   */
  toggleNotifications(event: Event): void {
    event.stopPropagation(); // Prevent document click listener
    this.isNotificationsOpen = !this.isNotificationsOpen;
    this.isProfileMenuOpen = false; // Close other menu
  }

  /**
   * Opens the settings modal via the UiService.
   */
  openSettings(): void {
    this.uiService.openSettingsModal();
    this.isProfileMenuOpen = false;
    this.isNotificationsOpen = false;
  }

  /**
   * Navigates to a specified internal route.
   */
  navigateTo(route: string): void {
    this.router.navigate([route]);
    this.isProfileMenuOpen = false;
  }

  /**
   * Logs the user out and navigates to the login page.
   */
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
    this.isProfileMenuOpen = false;
  }
}