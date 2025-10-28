import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css']
})
export class VolunteerSidebar implements OnInit {
  /**
   * The display name of the volunteer.
   * Defaults to 'Volunteer' until the profile is loaded.
   */
  volunteerName: string = 'Volunteer';

  /**
   * The initials of the volunteer, derived from their name.
   * Defaults to 'V'.
   */
  volunteerInitials: string = 'V';

  constructor(private authService: AuthService) {}

  /**
   * On component initialization, fetch the volunteer's profile
   * to update their display name and initials.
   */
  ngOnInit(): void {
    this.authService.getVolunteerProfile().subscribe({
      next: (data) => {
        if (data && data.name) {
          this.volunteerName = data.name;
          this.volunteerInitials = this.getInitials(data.name);
        }
        // If data is invalid but the request succeeds,
        // the component will gracefully use the default values.
      },
      error: (err) => {
        console.error('Failed to fetch volunteer profile', err);
        // On error, keep the default values ('Volunteer', 'V')
        // to ensure the UI doesn't break.
      }
    });
  }

  /**
   * Generates initials from a full name string.
   * - "John Doe" -> "JD"
   * - "John" -> "JO"
   * - "J" -> "J"
   * - "" -> "V" (fallback)
   * @param name The full name of the volunteer.
   * @returns A string of 1 or 2 characters for the initials.
   */
  private getInitials(name: string): string {
    // Trim whitespace and split name into parts, filtering out empty strings (e.g., from double spaces)
    const nameParts = name.trim().split(' ').filter(part => part.length > 0);

    if (nameParts.length > 1) {
      // Use first letter of the first name and first letter of the last name
      return (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase();
    } else if (nameParts.length === 1 && nameParts[0].length > 1) {
      // Use the first two letters of a single name
      return nameParts[0].substring(0, 2).toUpperCase();
    } else if (nameParts.length === 1) {
      // Use the single letter of a one-letter name
      return nameParts[0][0].toUpperCase();
    }
    
    return 'V'; // Default fallback if name is empty or invalid
  }
}