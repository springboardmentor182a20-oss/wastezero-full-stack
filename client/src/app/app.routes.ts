import { Routes } from '@angular/router';
import { LoginComponent } from './auth//login/login.component'; // Import the LoginComponent
import { SignupVolunteerComponent } from './auth/signup/signup-volunteer/signup-volunteer.component';
import { SignupNgoComponent } from './auth/signup/signup-ngo/signup-ngo.component';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password.component';
import { TermsAndConditionsComponent } from './auth/terms-and-conditions/terms-and-conditions.component';
import { VerifyEmailComponent } from './auth/verify-email/verify-email.component';
import { EmailVerifiedComponent } from './auth/email-verified/email-verified.component';
import { VolunteerDashboardComponent } from './dashboards/volunteer-dashboard/volunteer-dashboard.component';
import { NgoDashboardComponent } from './dashboards/ngo-dashboard/ngo-dashboard.component';
import { Opportunities } from './dashboards/ngo-dashboard/components/opportunities/opportunities';
import { Overview } from './dashboards/ngo-dashboard/components/overview/overview';
import { Volunteers } from './dashboards/ngo-dashboard/components/volunteers/volunteers';
import { ExploreOpportunities } from './dashboards/volunteer-dashboard/components/explore-opportunities/explore-opportunities';
import { NgoMessagesComponent } from './dashboards/ngo-dashboard/components/messages/messages';
import { Reports } from './dashboards/ngo-dashboard/components/reports/reports';
import { Settings } from './dashboards/ngo-dashboard/components/settings/settings';

// --- ADD IMPORTS for your new routes ---
import { MyProfile } from './dashboards/volunteer-dashboard/components/my-profile/my-profile';
import { ViewCertificates } from './dashboards/volunteer-dashboard/components/view-certificates/view-certificates';
import { HelpSupport } from './dashboards/volunteer-dashboard/components/help-support/help-support';

/**
 * Defines the main routing configuration for the entire application.
 * The Routes array maps URL paths to components, including nested routes for dashboards.
 */
export const routes: Routes = [
  // --- Authentication Routes ---
  { path: 'login', component: LoginComponent, title: 'Login' },
  { path: 'signup-volunteer', component: SignupVolunteerComponent, title: 'Volunteer Signup' },
  { path: 'signup-ngo', component: SignupNgoComponent, title: 'NGO Signup' },
  { path: 'forgot-password', component: ForgotPasswordComponent, title: 'Forgot Password' },
  { path: 'terms-and-conditions', component: TermsAndConditionsComponent, title: 'Terms & Conditions' },
  { path: 'verify-email', component: VerifyEmailComponent, title: 'Verify Email' },
  { path: 'email-verified', component: EmailVerifiedComponent, title: 'Email Verified' },

  // --- NGO Dashboard Routes (Parent Route) ---

  // Keep this if it's used elsewhere, though it's typically better to route everything through the nested 'ngo' path.
  { path: 'ngo-dashboard', component: NgoDashboardComponent, title: 'NGO Dashboard' }, 

  {
    path: 'ngo',
    component: NgoDashboardComponent, // The parent component that includes the dashboard layout (sidebar, header, router-outlet)
    title: 'NGO Dashboard',
    children: [
      // Default child route: Navigates from '/ngo' to '/ngo/overview'
      { path: '', redirectTo: 'overview', pathMatch: 'full' }, 
      
      // Main dashboard features for NGOs
      { path: 'opportunities', component: Opportunities, title: 'Opportunities' },
      { path: 'overview', component: Overview, title: 'Overview' },
      { path: 'volunteers', component: Volunteers, title: 'Volunteer List' },
      { path: 'messages', component: NgoMessagesComponent, title: 'Messages' },
      { path: 'reports', component: Reports, title: 'Reports' },
      { path: 'settings', component: Settings, title: 'Settings' },
    ],
  },
  
  // --- Volunteer Dashboard Routes (Parent Route) ---
  {
    // --- CHANGED path to 'volunteer' (consistent parent path) ---
    path: 'volunteer', 
    component: VolunteerDashboardComponent, // The parent component for the volunteer dashboard layout
    title: 'Volunteer Dashboard',
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' }, 

      // Main feature components (Eagerly loaded)
      { path: 'explore-opportunities', component: ExploreOpportunities, title: 'Explore Opportunities' },
      
      // Feature components using Lazy Loading (`loadComponent` for Angular Standalone components)
      { 
        path: 'my-applications', 
        loadComponent: () => import('./dashboards/volunteer-dashboard/components/my-applications/my-applications').then(m => m.MyApplications),
        title: 'My Applications'
      },
      { 
        path: 'active-projects', 
        loadComponent: () => import('./dashboards/volunteer-dashboard/components/active-projects/active-projects').then(m => m.ActiveProjects),
        title: 'Active Projects' 
      },
      { 
        path: 'overview', 
        loadComponent: () => import('./dashboards/volunteer-dashboard/components/overview/overview').then(m => m.Overview),
        title: 'Dashboard Overview'
      },
      { 
        path: 'messages', 
        loadComponent: () => import('./dashboards/volunteer-dashboard/components/messages/messages').then(m => m.VolunteerMessagesComponent),
        title: 'Messages'
      },
      
      // --- ADDED your new child routes (Eagerly loaded) ---
      { path: 'profile', component: MyProfile, title: 'My Profile' },
      { path: 'certificates', component: ViewCertificates, title: 'My Certificates' },
      { path: 'help-support', component: HelpSupport, title: 'Help & Support' },
    ],
  },

  // --- Fallback Route (Recommended) ---
  // { path: '**', redirectTo: 'login' }, 
];