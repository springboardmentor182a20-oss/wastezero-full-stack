// client/src/app/dashboards/volunteer-dashboard/components/active-projects/active-projects.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApplicationService } from '../../../../services/application.service';
import { MyApplication } from '../my-applications/my-application.model';
import { Subscription } from 'rxjs'; // For managing subscription

/**
 * Interface for NGO Team Contact details.
 */
interface NgoTeamContact {
  name: string;
  email: string;
  position: string;
}

@Component({
  selector: 'app-active-projects',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './active-projects.html',
  styleUrls: ['./active-projects.css']
})
export class ActiveProjects implements OnInit, OnDestroy {

  // --- Component State ---
  /** Tracks the data loading status. */
  public isLoading: boolean = true;
  /** Manages the subscription for cleaning up on component destruction to prevent memory leaks. */
  private projectSubscription?: Subscription;

  // --- Data Arrays ---
  public allApplications: MyApplication[] = [];
  /** Filtered list of projects with 'approved' status. */
  public activeProjects: MyApplication[] = [];
  /** Filtered list of projects with 'completed' status. */
  public completedProjects: MyApplication[] = [];

  // --- Summary Stats ---
  /** Total hours logged from completed projects. */
  public totalHours: number = 0;
  /** Count of completed projects. */
  public completedCount: number = 0;

  // --- Coordinator Contact Modal State ---
  /** Controls the visibility of the contact details modal. */
  public isContactModalVisible: boolean = false;
  /** Stores the contact details of the selected project coordinator(s). */
  public selectedProjectContacts: NgoTeamContact[] = [];

  // --- (Future Use) Mark Complete Modal ---
  public isCompleteModalVisible: boolean = false;
  public projectToComplete: MyApplication | null = null;
  public completionFeedback: string = '';
  public completionHours: number | null = null;

  /**
   * Inject the required services.
   * @param applicationService Service to fetch volunteer application data.
   */
  constructor(private applicationService: ApplicationService) {}

  /**
   * Initializes the component and starts loading project data.
   */
  ngOnInit(): void {
    this.loadProjects();
  }

  /**
   * Fetches volunteer applications, filters them into active and completed lists,
   * and calculates the total hours logged. Includes robust error handling.
   */
  public loadProjects(): void {
    this.isLoading = true;

    this.projectSubscription = this.applicationService.getVolunteerApplications().subscribe({
      next: (applications: MyApplication[]) => {
        this.allApplications = applications;

        // Filter applications
        this.activeProjects = applications.filter(
          app => app.applicationDetails.status === 'approved'
        );
        this.completedProjects = applications.filter(
          app => app.applicationDetails.status === 'completed'
        );

        // Summary stats
        this.completedCount = this.completedProjects.length;
        this.totalHours = this.completedProjects.reduce(
          (sum, app) => sum + (app.review?.hoursCompleted || 0),
          0
        );

        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Failed to load volunteer projects:', err);
        this.isLoading = false;
        // In a real app, show user feedback (toast, alert, etc.)
      }
    });
  }

  /**
   * Opens the coordinator contact modal for a given project.
   * @param project The project whose coordinators to display.
   */
  public onContactCoordinator(project: MyApplication): void {
    this.selectedProjectContacts = project.activeProject?.ngoTeamContacts || [];
    this.isContactModalVisible = true;
  }

  /**
   * Closes the contact modal.
   */
  public onCloseContactModal(): void {
    this.isContactModalVisible = false;
    this.selectedProjectContacts = [];
  }

  /**
   * Closes the Mark Complete modal (future feature placeholder).
   */
  public onCloseCompleteModal(): void {
    this.isCompleteModalVisible = false;
    this.projectToComplete = null;
    this.completionFeedback = '';
    this.completionHours = null;
  }

  /**
   * Lifecycle hook: Cleans up subscriptions to prevent memory leaks.
   */
  ngOnDestroy(): void {
    this.projectSubscription?.unsubscribe();
  }
}
