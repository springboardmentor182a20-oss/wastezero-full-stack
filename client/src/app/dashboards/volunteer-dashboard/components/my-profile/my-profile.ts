// client/src/app/dashboards/volunteer-dashboard/components/my-profile/my-profile.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import {
  VolunteerService,
  FullVolunteerProfile,
} from '../../../../services/volunteer.service';
import { AuthService } from '../../../../services/auth.service';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';

/**
 * Type definition for the available tabs in the profile section.
 */
type ProfileTab = 'profileInfo' | 'stats' | 'preferences' | 'help';

@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './my-profile.html',
  styleUrl: './my-profile.css',
  providers: [DatePipe],
})
export class MyProfile implements OnInit, OnDestroy {
  /** The currently active tab. */
  activeTab: ProfileTab = 'profileInfo';

  /** Form group for the main profile information. */
  profileForm: FormGroup;

  /** Form group for the user's volunteering preferences. */
  preferencesForm: FormGroup;

  /** Local state for displaying user's basic info in the header. */
  user = {
    initials: 'V',
    name: 'Volunteer',
    email: '',
    profilePictureUrl: '',
  };

  /** The file selected by the user for profile picture upload. */
  selectedFile: File | null = null;

  /** Data URL for previewing the selected profile picture. */
  previewUrl: string | ArrayBuffer | null = null;

  /** Loading state for the profile form submission. */
  isSubmittingProfile = false;

  /** Loading state for the preferences form submission. */
  isSubmittingPreferences = false;

  /** Subject to manage component subscriptions and prevent memory leaks. */
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private volunteerService: VolunteerService,
    private authService: AuthService,
    private datePipe: DatePipe
  ) {
    // Initialize Profile Form
    this.profileForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: [{ value: '', disabled: true }], // Email is not editable
      phone: [''],
      location: [''],
      dateOfBirth: ['', [this.noFutureDateValidator]], // Apply custom validator
      bio: [''],
      skills: [''],
      interests: [''],
    });

    // Initialize Preferences Form
    this.preferencesForm = this.fb.group({
      availability: ['Flexible'],
      preferredCommitmentLevel: ['Moderate (5-10 hours/week)'],
      maximumTravelDistance: ['Within 10 miles'],
    });
  }

  /**
   * On component initialization, load the user's profile data.
   */
  ngOnInit(): void {
    this.loadProfileData();
  }

  /**
   * On component destruction, complete the destroy$ subject to unsubscribe
   * from all active subscriptions.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // --- Custom Validator: Prevent Future Dates ---
  /**
   * A custom validator for form controls to ensure the selected date is not in the future.
   * @param control - The form control (e.g., date input) to validate.
   * @returns A ValidationErrors object if the date is in the future, otherwise null.
   */
  private noFutureDateValidator(
    control: AbstractControl
  ): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null; // No error if empty (use Validators.required for that)
    }

    // Parse date manually as yyyy-MM-dd to avoid timezone offset issues
    // from JavaScript's default Date constructor with strings.
    const [year, month, day] = value.split('-').map(Number);
    const selectedDate = new Date(Date.UTC(year, month - 1, day));

    // Get today's date at UTC midnight for a clean comparison
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (selectedDate > today) {
      return { futureDate: true }; // Return error object
    }

    return null; // Valid
  }
  // --- End Custom Validator ---

  /**
   * Loads the full volunteer profile from the VolunteerService.
   * Populates both the profile and preferences forms.
   * Falls back to `loadBasicData` on error.
   */
  loadProfileData(): void {
    this.volunteerService
      .getProfile()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: FullVolunteerProfile) => {
          // Update user header info
          this.user.name = `${data.firstName} ${data.lastName}`;
          this.user.email = data.email;
          this.user.initials = this.getInitials(data.firstName, data.lastName);
          this.user.profilePictureUrl = data.profile.profilePictureUrl || '';
          if (this.user.profilePictureUrl) {
            this.previewUrl = this.user.profilePictureUrl;
          }

          // Format Date of Birth for the HTML5 <input type="date">
          const dob = data.profile.dateOfBirth
            ? this.datePipe.transform(data.profile.dateOfBirth, 'yyyy-MM-dd')
            : '';

          // Populate the profile form
          this.profileForm.patchValue({
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            phone: data.profile.phone,
            location: data.profile.location,
            dateOfBirth: dob,
            bio: data.profile.bio,
            // Convert arrays to comma-separated strings for text inputs
            skills: (data.profile.skills || []).join(', '),
            interests: (data.profile.interests || []).join(', '),
          });

          // Populate the preferences form
          this.preferencesForm.patchValue(data.preferences);
        },
        error: (err) => {
          console.error('Failed to load full profile data', err);
          // Fallback to basic info if the detailed profile fails
          this.loadBasicData();
        },
      });
  }

  /**
   * Loads basic user data (name, email) from the AuthService.
   * This is used as a fallback if the full profile load fails.
   */
  loadBasicData(): void {
    this.authService
      .getVolunteerProfile()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.user.name = `${data.firstName} ${data.lastName}`;
          this.user.email = data.email;
          this.user.initials = this.getInitials(data.firstName, data.lastName);
          this.profileForm.patchValue({
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
          });
        },
        error: (err) => {
          console.error('Failed to load basic profile data', err);
        },
      });
  }

  /**
   * Generates initials from the user's first and last name.
   * @param firstName - The user's first name.
   * @param lastName - The user's last name.
   * @returns A 1 or 2-character string of initials.
   */
  private getInitials(firstName: string, lastName: string): string {
    const fName = firstName || '';
    const lName = lastName || '';
    if (fName && lName) {
      return (fName[0] + lName[0]).toUpperCase();
    } else if (fName) {
      return fName.substring(0, 2).toUpperCase();
    }
    return 'V'; // Default initial
  }

  /**
   * Sets the currently active tab.
   * @param tab - The tab to activate.
   */
  selectTab(tab: ProfileTab): void {
    this.activeTab = tab;
  }

  /**
   * Handles the file input change event for the profile picture.
   * Sets the `selectedFile` and generates a `previewUrl` using FileReader.
   * @param event - The DOM event from the file input.
   */
  onFileSelected(event: Event): void {
    const element = event.target as HTMLInputElement;
    if (element.files && element.files.length > 0) {
      this.selectedFile = element.files[0];

      // Read the file to generate a preview
      const reader = new FileReader();
      reader.onload = () => (this.previewUrl = reader.result);
      reader.readAsDataURL(this.selectedFile);
    }
  }

  /**
   * Handles the submission of the main profile form.
   * Validates the form, constructs FormData, and sends it to the update service.
   */
  onProfileSave(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched(); // Show validation errors
      return;
    }

    this.isSubmittingProfile = true;
    const formData = new FormData();
    const formValue = this.profileForm.getRawValue();

    // Append all form fields to FormData
    Object.keys(formValue).forEach((key) => {
      // Don't append the 'email' field as it's disabled and not part of the update
      if (key !== 'email') {
        formData.append(key, formValue[key]);
      }
    });

    // Append the profile picture if a new one was selected
    if (this.selectedFile) {
      formData.append(
        'profilePicture',
        this.selectedFile,
        this.selectedFile.name
      );
    }

    this.volunteerService
      .updateProfile(formData)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => (this.isSubmittingProfile = false)) // Reset loading state on complete or error
      )
      .subscribe({
        next: (updatedProfile) => {
          console.log('Profile updated successfully', updatedProfile);
          // Update the preview with the new URL from the server
          if (updatedProfile.profile.profilePictureUrl) {
            this.user.profilePictureUrl =
              updatedProfile.profile.profilePictureUrl;
            this.previewUrl = updatedProfile.profile.profilePictureUrl;
          }
          alert('Profile saved!');
        },
        error: (err) => {
          console.error('Failed to update profile', err);
          alert('Error saving profile.');
        },
      });
  }

  /**
   * Handles the submission of the preferences form.
   */
  onPreferencesSave(): void {
    if (this.preferencesForm.invalid) {
      this.preferencesForm.markAllAsTouched();
      return;
    }

    this.isSubmittingPreferences = true;

    this.volunteerService
      .updatePreferences(this.preferencesForm.value)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => (this.isSubmittingPreferences = false)) // Reset loading state
      )
      .subscribe({
        next: (res) => {
          console.log('Preferences updated', res);
          alert('Preferences saved!');
        },
        error: (err) => {
          console.error('Failed to update preferences', err);
          alert('Error saving preferences.');
        },
      });
  }
}