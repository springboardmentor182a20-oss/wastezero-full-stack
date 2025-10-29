import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { VerifyEmailComponent } from './components/verify-email/verify-email.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ProfileComponent } from './components/profile/profile.component';
import { OpportunitiesComponent } from './components/opportunities/opportunities.component';
import { MessageComponent } from './components/message/message.component';
import { NotificationComponent } from './components/notification/notification.component';
import { OpportunityFormComponent } from './components/opportunities/opportunity-form/opportunity-form.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'verify-email', component: VerifyEmailComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'opportunities', component: OpportunitiesComponent },
  { path: 'opportunities/create', component: OpportunityFormComponent },
  { path: 'messages', component: MessageComponent },
  { path: 'notifications', component: NotificationComponent },
  { path: '**', redirectTo: '/' } // Wildcard route for 404 page
];
