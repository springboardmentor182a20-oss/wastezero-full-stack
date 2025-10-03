import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, Route } from '@angular/router';
import { AppComponent } from './app/app.component';
import { HomeComponent } from './app/components/home/home.component';
import { DashboardComponent } from './app/components/dashboard/dashboard.component';
import { OpportunitiesComponent } from './app/components/opportunities/opportunities.component';
import { MessageComponent } from './app/components/message/message.component';
import { NotificationComponent } from './app/components/notification/notification.component';
import { ProfileComponent } from './app/components/profile/profile.component';

const routes: Route[] = [
  { path: '', component: HomeComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'opportunities', component: OpportunitiesComponent },
  { path: 'messages', component: MessageComponent },
  { path: 'notifications', component: NotificationComponent },
  { path: 'profile', component: ProfileComponent },
];

bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes)],
});
