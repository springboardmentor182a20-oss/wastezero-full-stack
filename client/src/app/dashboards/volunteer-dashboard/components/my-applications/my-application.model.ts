// client/src/app/dashboards/volunteer-dashboard/components/my-applications/my-application.model.ts

// Type for the application status
type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'interview_scheduled' | 'withdrawn' | 'completed';

// --- SUB-INTERFACES ---

/**
 * Core details and status timeline timestamps for the application.
 */
interface ApplicationDetails {
  status: ApplicationStatus;
  motivation: string;
  appliedAt: string; // ISO Date string or Date object
  withdrawnAt?: string; // ISO Date string or Date object
  approvedAt?: string; // ISO Date string or Date object
  rejectedAt?: string; // ISO Date string or Date object
  movedToActiveAt?: string; // ISO Date string or Date object
  completedAt?: string; // ISO Date string or Date object
  lastUpdatedAt?: string; // ISO Date string or Date object
}

/**
 * A snapshot of a single event in the application's history.
 */
interface ApplicationTimelineEvent {
  status: string;
  timestamp: string; // ISO Date string or Date object
  note?: string;
}

/**
 * Snapshot of the volunteer's profile at the time of application.
 */
interface VolunteerInfoSnapshot {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  skills: string[];
  interests: string[];
  availability: string;
  bio: string;
  profilePictureUrl: string;
}

/**
 * Snapshot of the opportunity details at the time of application.
 */
interface OpportunityInfoSnapshot {
  title: string;
  description: string;
  startDate: string; // ISO Date string or Date object
  endDate?: string; // ISO Date string or Date object
  duration: string;
  location: string;
  workType: 'remote' | 'on-site' | 'hybrid';
  ngoName: string;
  ngoType: string;
  ngoEmail: string;
  ngoPhone: string;
}

/**
 * Details regarding a scheduled interview.
 */
interface InterviewDetails {
  isScheduled: boolean;
  scheduledAt?: string; // ISO Date string or Date object
  interviewDate?: string; // ISO Date string or Date object
  interviewTime?: string;
  interviewType?: 'In-Person' | 'Online';
  notes?: string;
}

/**
 * Contact information for a specific member of the NGO team.
 */
interface NgoTeamContact {
  name: string;
  email: string;
  position: string;
}

/**
 * Details specific to the project/task once the application is 'approved' or 'active'.
 */
interface ActiveProject {
  startedAt: string; // ISO Date string or Date object
  endDate?: string; // ISO Date string or Date object
  totalLearningHours?: number;
  feedback?: string;
  markCompleteAt?: string; // ISO Date string or Date object
  ngoTeamContacts: NgoTeamContact[];
}

/**
 * Final review and performance metrics once the project is completed.
 */
interface ReviewDetails {
  performanceRating?: number; // 1-5
  feedback?: string;
  hoursCompleted?: number;
  reviewedAt?: string; // ISO Date string or Date object
}


// --- MAIN MODEL ---

/**
 * The main model representing a volunteer's application to an opportunity.
 */
export interface MyApplication {
  _id: string;

  // Relationships
  volunteerId: string;
  ngoId: string;
  opportunityId: string;

  // Details
  applicationDetails: ApplicationDetails;
  applicationTimeline: ApplicationTimelineEvent[];
  volunteerInfoSnapshot: VolunteerInfoSnapshot;
  opportunityInfoSnapshot: OpportunityInfoSnapshot;
  interview: InterviewDetails;
  activeProject: ActiveProject;
  review: ReviewDetails;
  
  // Timestamps
  createdAt: string; // ISO Date string or Date object
  updatedAt: string; // ISO Date string or Date object
}