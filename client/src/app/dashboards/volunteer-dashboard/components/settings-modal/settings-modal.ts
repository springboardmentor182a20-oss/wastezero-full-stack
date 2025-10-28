// client/src/app/dashboards/volunteer-dashboard/components/settings-modal/settings-modal.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  FormGroup,
} from '@angular/forms';
import { UiService } from '../../../../services/ui.service';
import {
  AuthService,
  VolunteerSettings,
} from '../../../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-settings-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './settings-modal.html',
  styleUrls: ['./settings-modal.css'],
})
export class SettingsModal implements OnInit {
  // Tracks the currently active settings tab
  activeTab: string = 'appearance';
  // Controls the display of the loading spinner
  isLoading: boolean = true;

  // Default settings model, merged with fetched data
  settings: VolunteerSettings = {
    appearance: {
      darkMode: false,
      compactMode: false,
      displaySize: 'medium',
    },
    notifications: {
      channels: { email: true, push: true, sms: false },
      preferences: {
        applicationUpdates: true,
        newOpportunities: true,
        weeklyDigest: false,
      },
    },
    privacy: {
      profileVisibility: 'public',
      showEmail: false,
      showPhone: false,
      allowMessages: true,
    },
    language: {
      language: 'en',
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
    },
  };

  // Form group for the 'Change Password' feature
  passwordForm: FormGroup;
  // Holds success or error messages for the password form
  passwordMessage: { type: 'success' | 'error'; text: string } | null = null;

  // Model for the account deletion confirmation input
  deleteConfirmation: string = '';

  constructor(
    private uiService: UiService,
    private authService: AuthService,
    private fb: FormBuilder,
    private router: Router
  ) {
    // Initialize the password form with validators
    this.passwordForm = this.fb.group(
      {
        currentPassword: ['', [Validators.required]],
        newPassword: ['', [Validators.required, Validators.minLength(8)]],
        confirmNewPassword: ['', [Validators.required]],
      },
      // Use a custom validator to ensure new passwords match
      { validator: this.passwordMatchValidator }
    );
  }

  /**
   * On component initialization, load the user's settings.
   */
  ngOnInit(): void {
    this.loadSettings();
  }

  /**
   * Custom validator for the password form to check if
   * 'newPassword' and 'confirmNewPassword' fields match.
   * @param g - The form group to validate.
   * @returns An error object { mismatch: true } or null.
   */
  passwordMatchValidator(g: FormGroup) {
    return g.get('newPassword')?.value === g.get('confirmNewPassword')?.value
      ? null
      : { mismatch: true };
  }

  /**
   * Fetches the user's settings from the AuthService.
   */
  loadSettings(): void {
    this.isLoading = true;
    this.authService.getSettings().subscribe({
      next: (data) => {
        // Merge fetched data with defaults to ensure all properties are set
        this.settings = { ...this.settings, ...data };
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load settings', err);
        // Still hide loading on error to show the (default) form
        this.isLoading = false;
      },
    });
  }

  /**
   * Closes the settings modal via the UiService.
   */
  closeModal(): void {
    this.uiService.closeSettingsModal();
  }

  /**
   * Sets the active tab.
   * @param tabName - The name of the tab to activate.
   */
  selectTab(tabName: string): void {
    this.activeTab = tabName;
  }

  /**
   * Saves a specific section of the settings object.
   * @param section - The key of the settings object to save.
   */
  saveSettings(
    section: 'appearance' | 'notifications' | 'privacy' | 'language'
  ): void {
    const settingsToSave = { [section]: this.settings[section] };

    this.authService.updateSettings(settingsToSave).subscribe({
      next: (updatedSettings) => {
        // Merge the response to ensure data is in sync with the backend
        this.settings = { ...this.settings, ...updatedSettings };
        console.log(`${section} settings saved!`);
        // TODO: Implement a user-facing success toast/message
      },
      error: (err) => {
        console.error(`Failed to save ${section} settings`, err);
        // TODO: Implement a user-facing error toast/message
      },
    });
  }

  /**
   * Handles the 'Change Password' form submission.
   */
  changePassword(): void {
    // Stop if the form is invalid
    if (this.passwordForm.invalid) {
      this.passwordMessage = {
        type: 'error',
        text: 'Please correct the errors in the form.',
      };
      return;
    }

    this.passwordMessage = null; // Clear previous messages
    const { currentPassword, newPassword } = this.passwordForm.value;

    this.authService.changePassword({ currentPassword, newPassword }).subscribe({
      next: (res) => {
        this.passwordMessage = {
          type: 'success',
          text: 'Password changed successfully!',
        };
        this.passwordForm.reset(); // Clear form on success
      },
      error: (err) => {
        // Display backend error message if available, otherwise a generic one
        this.passwordMessage = {
          type: 'error',
          text: err.error?.message || 'Failed to change password.',
        };
      },
    });
  }

  /**
   * Handles the 'Delete Account' button click.
   * Confirms the action before proceeding.
   */
  deleteAccount(): void {
    // Extra safeguard: only proceed if the confirmation text matches
    if (this.deleteConfirmation !== 'DELETE') {
      return;
    }

    // Use a browser confirm dialog for final verification
    if (
      window.confirm('Are you absolutely sure? This action cannot be undone.')
    ) {
      this.authService.deleteAccount().subscribe({
        next: () => {
          alert('Account deleted successfully.');
          this.closeModal();
          this.authService.logout(); // Log the user out
          this.router.navigate(['/auth/login']); // Redirect to login
        },
        error: (err) => {
          console.error('Failed to delete account', err);
          alert(err.error?.message || 'Failed to delete account.');
        },
      });
    }
  }
}