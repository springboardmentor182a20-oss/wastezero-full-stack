// src/app/dashboards/ngo-dashboard/components/opportunities/opportunity.model.ts

// ✅ NEW: Interface for the embedded applicant data
export interface EmbeddedApplicant {
  volunteerId: string;
  name: string;
  email: string;
  appliedAt: string;
  status: 'pending' | 'interview' | 'approved' | 'rejected';
}

// ✅ NEW: Interface for pause history
export interface PauseHistory {
  pausedAt: string;
  resumedAt: string | null;
}

export interface Opportunity {
  _id: string;
  // ✅ RENAMED: from 'title' to 'opportunityTitle'
  opportunityTitle: string; 
  description: string;
  status: 'active' | 'paused' | 'deleted';
  // ✅ RENAMED: from 'skillsRequired' to 'requiredSkills'
  requiredSkills: string[]; 
  location: string;
  // ✅ RENAMED: from 'locationType' to 'workType'
  workType: 'remote' | 'on-site' | 'hybrid';
  duration: string;
  startDate: string;
  endDate?: string;
  // ✅ RENAMED: from 'ngo' to 'ngoId' and 'any[]' to 'EmbeddedApplicant[]'
  ngoId: {
    _id: string;
    ngoName: string;
    ngoType: string;
  } | null;
  // ✅ UPDATED: This is now an array of objects
  applicants: EmbeddedApplicant[];
  
  // ✅ --- NEW FIELDS ---
  applicantsCount: number;
  deletedAt?: string | null;
  pauseHistory: PauseHistory[];
  
  createdAt?: string;
  updatedAt?: string;
}