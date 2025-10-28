// client/src/app/dashboards/ngo-dashboard/components/volunteers/application.model.ts

interface ApplicationDetails {
  /** * @description Application status: pending -> interview_scheduled -> approved -> completed/rejected 
   * The status 'interview' in the original model seems to be a redundant synonym, replaced with 'interview_scheduled'.
   */
  status: 'pending' | 'interview_scheduled' | 'approved' | 'rejected' | 'withdrawn' | 'completed';
  motivation?: string;
  appliedAt: string;
  withdrawnAt?: string | null;
  approvedAt?: string | null;
  rejectedAt?: string | null;
  movedToActiveAt?: string | null;
  completedAt?: string | null;
}

interface Interview {
  isScheduled: boolean;
  scheduledAt?: string | null;
  interviewDate?: string | null;
  interviewTime?: string | null;
  // ✅ Added 'Phone' as it's used in the interview modal form
  interviewType?: 'In-Person' | 'Virtual' | 'Phone'; 
  notes?: string;
}

interface VolunteerInfoSnapshot {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  location?: string;
  skills?: string[];
  interests?: string[];
  availability?: string;
  bio?: string;
  profilePictureUrl?: string;
  // ✅ Ensured volunteerId is non-optional for routing consistency
  volunteerId: string; 
}

interface OpportunityInfoSnapshot {
  title: string;
  description?: string;
  startDate?: string;
  duration?: string;
  location?: string;
  workType?: string;
}

interface Review {
  // Kept as string-based enum to match UI
  performanceRating: 'Excellent' | 'Good' | 'Average' | null;
  feedback: string;
  hoursCompleted: number | null;
  reviewedAt?: string | null;
}

/**
 * @description The main Application model for the frontend, combining all nested data structures.
 */
export interface VolunteerApplication {
  _id: string;
  volunteerId: string;
  ngoId: string;
  opportunityId: string;
  applicationDetails: ApplicationDetails;
  interview: Interview;
  volunteerInfoSnapshot: VolunteerInfoSnapshot;
  opportunityInfoSnapshot: OpportunityInfoSnapshot;
  review: Review;
  createdAt: string;
  updatedAt: string;
}