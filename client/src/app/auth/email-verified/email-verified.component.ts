import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';

// Define a union type for clarity and safety
type AccountType = 'volunteer' | 'ngo';

@Component({
  selector: 'app-email-verified',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './email-verified.component.html',
  styleUrls: ['./email-verified.component.css']
})
export class EmailVerifiedComponent implements OnInit {
  // Use the defined type for better type safety
  accountType: AccountType | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute // In case query params were needed (though not used here)
  ) {}

  /**
   * Initializes the component and attempts to determine the account type.
   * Priority: 1. Router state (preferred) -> 2. Local Storage.
   */
  ngOnInit(): void {
    try {
      // 1. Check for accountType passed via router state (preferred method)
      const state = history.state;
      const stateAccountType = state.accountType as AccountType | undefined;

      if (stateAccountType === 'volunteer' || stateAccountType === 'ngo') {
        this.accountType = stateAccountType;
        // Save to localStorage as a fallback for direct URL access or refresh
        localStorage.setItem('accountType', this.accountType);
        
      } else {
        // 2. Fallback: Check local storage
        const savedType = localStorage.getItem('accountType');

        if (savedType === 'volunteer' || savedType === 'ngo') {
          this.accountType = savedType as AccountType;
        } else {
          // Optional: Log or redirect if accountType is completely missing for verification page
          console.warn('Account type missing. Displaying generic success message.');
          // this.router.navigate(['/']); // Example: Redirect to home if critical data is missing
        }
      }
    } catch (error) {
      // Robust error handling for storage or history access issues
      console.error('Error in ngOnInit while determining account type:', error);
      // Fallback action, e.g., set to null or redirect
      this.accountType = null;
    }
  }


  /**
   * ✅ Navigates the user to the main login page.
   */
  goToLogin(): void {
    // Optionally clear localStorage item after successful retrieval to prevent future mis-use
    // localStorage.removeItem('accountType');
    this.router.navigate(['/login']);
  }

  /**
   * ✅ Navigates the user to the volunteer signup page (as per original logic).
   */
  registerAnother(): void {
    this.router.navigate(['/signup-volunteer']);
  }
}