import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
} from '@angular/forms';
import { NgoService } from '../../../../services/ngo.service'; // Adjust path as needed
import { Router } from '@angular/router'; // Import Router
import { forkJoin, of, Observable } from 'rxjs'; // Import forkJoin, of, and Observable
import { catchError } from 'rxjs/operators'; // Import catchError

// Define interfaces for your data structures
interface TeamMember {
  _id: string;
  fullName: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
}

interface Notifications {
  emailNotifications: {
    newVolunteerApplications: boolean;
    applicationStatusUpdates: boolean;
    newMessagesFromVolunteers: boolean;
    opportunitiesFullyStaffed: boolean;
    weeklySummaryReports: boolean;
    systemMaintenanceUpdates: boolean;
  };
  communicationPreferences: {
    dailyEmails: boolean;
    smsNotificationsForUrgent: boolean;
  };
}

@Component({
  selector: 'app-settings',
  // Add CommonModule and ReactiveFormsModule for forms and *ngIf/*ngFor
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings implements OnInit {
  /** The currently active settings tab. */
  activeTab: 'profile' | 'team' | 'notifications' | 'security' = 'profile';

  // --- Forms ---
  profileForm: FormGroup;
  notificationsForm: FormGroup;
  passwordForm: FormGroup;
  addMemberForm: FormGroup;
  editMemberForm: FormGroup;

  // --- Data ---
  teamMembers: TeamMember[] = [];
  ngoName: string = '';

  // --- Modal States ---
  showAddMemberModal = false;
  showEditMemberModal = false;
  showDeleteMemberModal = false;

  /** The team member currently being edited or deleted. */
  currentMember: TeamMember | null = null;

  /** Available roles for team member selection. */
  teamRoles = [
    'Administrator',
    'Volunteer Coordinator',
    'Communications Manager',
    'Event Manager',
    'HR Manager',
    'Viewer',
  ];

  // --- Message/Error Handling ---
  profileMessage: string = '';
  teamMessage: string = '';
  notificationMessage: string = '';
  securityMessage: string = '';

  // --- File Upload & Preview ---
  selectedLogo: File | null = null;
  selectedBanner: File | null = null;
  logoPreview: string | ArrayBuffer | null = null;
  bannerPreview: string | ArrayBuffer | null = null;

  // --- Security State ---
  /** Tracks the current state of the 2FA toggle. */
  is2FAEnabled: boolean = false;

  constructor(
    private fb: FormBuilder,
    private ngoService: NgoService,
    private router: Router // Inject Router
  ) {
    // Profile Form
    this.profileForm = this.fb.group({
      ngoName: ['', Validators.required],
      website: [''],
      missionStatement: [''],
      aboutUs: [''],
      // Email is made readonly in the HTML template
      contactEmail: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
      contactPhone: [''],
      address: [''],
    });

    // Notifications Form
    this.notificationsForm = this.fb.group({
      emailNotifications: this.fb.group({
        newVolunteerApplications: [true],
        applicationStatusUpdates: [true],
        newMessagesFromVolunteers: [true],
        opportunitiesFullyStaffed: [false],
        weeklySummaryReports: [true],
        systemMaintenanceUpdates: [true],
      }),
      communicationPreferences: this.fb.group({
        dailyEmails: [true],
        smsNotificationsForUrgent: [false],
      }),
    });

    // Security Forms
    this.passwordForm = this.fb.group(
      {
        currentPassword: ['', Validators.required],
        newPassword: ['', [Validators.required, Validators.minLength(6)]],
        confirmNewPassword: ['', Validators.required],
      },
      { validators: this.passwordMatchValidator }
    );

    // Team Modals Forms
    this.addMemberForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: [null, Validators.required],
    });

    this.editMemberForm = this.fb.group({
      fullName: ['', Validators.required],
      email: [{ value: '', disabled: true }], // Don't allow email edit
      role: [null, Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadSettings();
  }

  /**
   * Custom validator to ensure newPassword and confirmNewPassword match.
   * @param form The form group to validate.
   */
  passwordMatchValidator(form: AbstractControl) {
    const newPassword = form.get('newPassword')?.value;
    const confirmNewPassword = form.get('confirmNewPassword')?.value;
    return newPassword === confirmNewPassword ? null : { mismatch: true };
  }

  /**
   * Loads all organization settings from the service and patches the forms.
   */
  loadSettings() {
    this.ngoService.getNgoSettings().subscribe({
      next: (data) => {
        // (i) Patch Profile Form
        this.profileForm.patchValue({
          ngoName: data.ngoName,
          ...data.profile,
        });
        this.ngoName = data.ngoName; // Store original name
        // Set initial previews
        this.logoPreview = data.profile.logoUrl || null;
        this.bannerPreview = data.profile.bannerUrl || null;
        // Patch the disabled contactEmail field separately
        this.profileForm.controls['contactEmail'].setValue(data.profile.contactEmail);


        // (ii) Load Team
        this.teamMembers = data.team;

        // (iii) Patch Notifications Form
        this.notificationsForm.patchValue(data.notifications);

        // (iv) Patch Security (2FA toggle)
        this.is2FAEnabled = data.security.twoFactorEnabled;
      },
      error: (err) => {
        console.error('Failed to load settings', err);
        this.profileMessage = 'Error: Could not load settings.';
      },
    });
  }

  // --- Tab Navigation ---

  /**
   * Switches the active settings tab.
   * @param tab The tab to switch to.
   */
  selectTab(tab: 'profile' | 'team' | 'notifications' | 'security') {
    this.activeTab = tab;
  }

  // --- (i) Profile Logic ---

  /**
   * Handles the logo file selection and generates a preview.
   * @param event The file input change event.
   */
  onLogoSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.selectedLogo = file;
      const reader = new FileReader();
      reader.onload = () => (this.logoPreview = reader.result);
      reader.readAsDataURL(file);
    }
  }

  /**
   * Handles the banner file selection and generates a preview.
   * @param event The file input change event.
   */
  onBannerSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.selectedBanner = file;
      const reader = new FileReader();
      reader.onload = () => (this.bannerPreview = reader.result);
      reader.readAsDataURL(file);
    }
  }

  /**
   * Saves profile text changes and/or uploads new logo/banner images.
   * Uses forkJoin to run all save operations in parallel.
   */
  saveProfile() {
    // 1. Validate form first
    if (this.profileForm.invalid) {
      this.profileMessage = 'Error: Please ensure all required fields are filled correctly.';
      this.profileForm.markAllAsTouched(); // Show errors on all fields
      return;
    }
    
    this.profileMessage = 'Saving...';

    // 2. Create an array for all observables
    const saveObservables: Observable<any>[] = [];

    // 3. Add the profile update observable if form is dirty
    if (this.profileForm.dirty) {
      // Use .getRawValue() to include the disabled contactEmail
      saveObservables.push(
        this.ngoService.updateProfile(this.profileForm.getRawValue())
      );
    }

    // 4. Add logo upload observable
    if (this.selectedLogo) {
      saveObservables.push(
        this.ngoService
          .uploadLogo(this.selectedLogo)
          .pipe(catchError((err) => of({ error: 'Logo upload failed' })))
      );
    }

    // 5. Add banner upload observable
    if (this.selectedBanner) {
      saveObservables.push(
        this.ngoService
          .uploadBanner(this.selectedBanner)
          .pipe(catchError((err) => of({ error: 'Banner upload failed' })))
      );
    }
    
    // 6. Check if there is anything to save
    if (saveObservables.length === 0) {
        this.profileMessage = 'No changes to save.';
        setTimeout(() => (this.profileMessage = ''), 3000);
        return;
    }

    // 7. Run all observables in parallel
    forkJoin(saveObservables).subscribe({
      next: (results) => {
        let saveSuccess = true;
        let uploadErrors: string[] = [];

        // Check for profile save result (assuming it returns the profile)
        const profileResult = results.find(r => r && r.ngoName);
        if (profileResult) {
          this.ngoName = profileResult.ngoName; // Update name
        }

        // Check for upload errors
        results.forEach((res) => {
          if (res && res.error) {
            saveSuccess = false;
            uploadErrors.push(res.error);
          }
        });

        if (saveSuccess) {
          this.profileMessage = 'Profile saved successfully!';
        } else {
          this.profileMessage = `Error: Profile saved, but uploads failed: ${uploadErrors.join(
            ', '
          )}`;
        }

        // Reset file selections and form state
        this.selectedLogo = null;
        this.selectedBanner = null;
        this.profileForm.markAsPristine(); // Mark form as "not dirty"
        setTimeout(() => (this.profileMessage = ''), 4000);
      },
      error: (err) => {
        this.profileMessage = `Error: ${
          err.error.message || 'Could not save profile.'
        }`;
      },
    });
  }

  // --- (ii) Team Logic ---

  /** Opens the modal to add a new team member. */
  openAddMemberModal() {
    this.addMemberForm.reset({ role: null });
    this.showAddMemberModal = true;
  }

  /** Closes the add team member modal. */
  closeAddMemberModal() {
    this.showAddMemberModal = false;
    this.teamMessage = '';
  }

  /** Handles the submission of the add team member form. */
  onAddMember() {
    if (this.addMemberForm.invalid) return;

    this.ngoService.addTeamMember(this.addMemberForm.value).subscribe({
      next: (res) => {
        this.teamMembers.push(res.member);
        this.teamMessage = 'Member added successfully!';
        this.closeAddMemberModal();
        setTimeout(() => (this.teamMessage = ''), 3000);
      },
      error: (err) => {
        // Display server-side email validation error
        this.addMemberForm.controls['email'].setErrors({
          serverError: err.error.message,
        });
        this.teamMessage = `Error: ${
          err.error.message || 'Could not add member.'
        }`;
      },
    });
  }

  /**
   * Opens the modal to edit an existing team member.
   * @param member The team member to edit.
   */
  openEditMemberModal(member: TeamMember) {
    this.currentMember = member;
    this.editMemberForm.patchValue({
      fullName: member.fullName,
      email: member.email,
      role: member.role,
    });
    this.showEditMemberModal = true;
  }

  /** Closes the edit team member modal. */
  closeEditMemberModal() {
    this.showEditMemberModal = false;
    this.currentMember = null;
    this.teamMessage = '';
  }

  /** Handles the submission of the edit team member form. */
  onUpdateMember() {
    if (this.editMemberForm.invalid || !this.currentMember) return;

    // We only send fields that can be changed
    const updateData = {
      fullName: this.editMemberForm.value.fullName,
      role: this.editMemberForm.value.role,
      status: this.currentMember.status, // Status isn't edited in this modal
    };

    this.ngoService
      .updateTeamMember(this.currentMember._id, updateData)
      .subscribe({
        next: (res) => {
          // Find and update the member in the local array
          const index = this.teamMembers.findIndex(
            (m) => m._id === this.currentMember!._id
          );
          if (index > -1) {
            this.teamMembers[index] = {
              ...this.teamMembers[index],
              ...res.member,
            };
          }
          this.teamMessage = 'Member updated!';
          this.closeEditMemberModal();
          setTimeout(() => (this.teamMessage = ''), 3000);
        },
        error: (err) => {
          this.teamMessage = `Error: ${
            err.error.message || 'Could not update member.'
          }`;
        },
      });
  }

  /**
   * Opens the confirmation modal to delete a team member.
   * @param member The team member to delete.
   */
  openDeleteMemberModal(member: TeamMember) {
    this.currentMember = member;
    this.showDeleteMemberModal = true;
  }

  /** Closes the delete team member modal. */
  closeDeleteMemberModal() {
    this.showDeleteMemberModal = false;
    this.currentMember = null;
    this.teamMessage = '';
  }

  /** Handles the confirmation of team member deletion. */
  onDeleteMember() {
    if (!this.currentMember) return;

    this.ngoService.removeTeamMember(this.currentMember._id).subscribe({
      next: (res) => {
        this.teamMembers = this.teamMembers.filter(
          (m) => m._id !== this.currentMember!._id
        );
        this.teamMessage = 'Member removed.';
        this.closeDeleteMemberModal();
        setTimeout(() => (this.teamMessage = ''), 3000);
      },
      error: (err) => {
        this.teamMessage = `Error: ${
          err.error.message || 'Could not remove member.'
        }`;
      },
    });
  }

  // --- (iii) Notifications Logic ---

  /** Saves the updated notification preferences. */
  saveNotifications() {
    this.notificationMessage = 'Saving...';
    this.ngoService.updateNotifications(this.notificationsForm.value).subscribe({
      next: (res) => {
        this.notificationMessage = 'Notification settings saved!';
        this.notificationsForm.patchValue(res.notifications);
        this.notificationsForm.markAsPristine(); // Mark as not dirty
        setTimeout(() => (this.notificationMessage = ''), 3000);
      },
      error: (err) => {
        this.notificationMessage = `Error: ${
          err.error.message || 'Could not save settings.'
        }`;
      },
    });
  }

  // --- (iv) Security Logic ---

  /** Handles the submission of the change password form. */
  onChangePassword() {
    if (this.passwordForm.invalid) {
      this.securityMessage = 'Error: Please correct the errors.';
      return;
    }

    const { currentPassword, newPassword } = this.passwordForm.value;

    this.securityMessage = 'Updating password...';
    this.ngoService.changePassword({ currentPassword, newPassword }).subscribe({
      next: (res) => {
        this.securityMessage = 'Password updated successfully!';
        this.passwordForm.reset();
        // Manually mark as pristine and remove errors
        Object.keys(this.passwordForm.controls).forEach(key => {
          this.passwordForm.get(key)?.markAsPristine();
          this.passwordForm.get(key)?.setErrors(null);
        });
        setTimeout(() => (this.securityMessage = ''), 3000);
      },
      error: (err) => {
        this.securityMessage = `Error: ${
          err.error.message || 'Could not update password.'
        }`;
      },
    });
  }

  /**
   * Toggles the 2FA status for the account.
   * @param event The checkbox change event.
   */
  onToggle2FA(event: Event) {
    const isEnabled = (event.target as HTMLInputElement).checked;
    this.ngoService.updateTwoFactor(isEnabled).subscribe({
      next: (res) => {
        this.is2FAEnabled = isEnabled; // Update state on success
        this.securityMessage = res.message;
        setTimeout(() => (this.securityMessage = ''), 3000);
      },
      error: (err) => {
        this.securityMessage = `Error: ${err.error.message}`;
        // Revert the checkbox state on failure
        (event.target as HTMLInputElement).checked = !isEnabled;
      },
    });
  }

  /** Handles the account deletion process with confirmation. */
  onDeleteAccount() {
    // Add a confirmation prompt
    if (
      confirm(
        `Are you sure you want to delete this organization? This action CANNOT be undone.`
      )
    ) {
      this.ngoService.deleteAccount().subscribe({
        next: (res) => {
          alert('Account deleted successfully.');
          // Logout and Redirect
          localStorage.removeItem('token'); // Clear the token
          this.router.navigate(['/auth/signup-ngo']); // Navigate to signup page
        },
        error: (err) => {
          this.securityMessage = `Error: ${err.error.message}`;
        },
      });
    }
  }
}