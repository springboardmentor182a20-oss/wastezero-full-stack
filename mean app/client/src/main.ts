import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, Route } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { AppComponent } from './app/app.component';
import { HomeComponent } from './app/components/home/home.component';
import { VolunteerDashboardComponent } from './app/components/dashboard/volunteer/dashboard.component';
import { NgoDashboardComponent } from './app/components/dashboard/ngo/dashboard.component';
import { OpportunitiesComponent } from './app/components/opportunities/opportunities.component';
import { MessageComponent } from './app/components/message/message.component';
import { NotificationComponent } from './app/components/notification/notification.component';
import { ProfileComponent } from './app/components/profile/profile.component';
import { CreateOpportunityComponent } from './app/components/opportunities/create-opportunity.component';
import { EditOpportunityComponent } from './app/components/opportunities/edit-opportunity.component';

const routes: Route[] = [
  { path: '', component: HomeComponent },
  { path: 'dashboard', component: VolunteerDashboardComponent },
  { path: 'opportunities', component: OpportunitiesComponent },
  { path: 'opportunities/create', component: CreateOpportunityComponent },
  { path: 'opportunities/:id/edit', component: EditOpportunityComponent },
  { path: 'messages', component: MessageComponent },
  { path: 'notifications', component: NotificationComponent },
  { path: 'profile', component: ProfileComponent },
];

bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes), provideHttpClient()],
});
