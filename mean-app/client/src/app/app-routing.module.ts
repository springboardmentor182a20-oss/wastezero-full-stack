import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: 'auth', loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule) },
  { path: 'mail-verification', loadChildren: () => import('./features/mail-verification/mail-verification.module').then(m => m.MailVerificationModule) },
  { path: 'dashboard', loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule) },
  { path: 'opportunities', loadChildren: () => import('./features/opportunities/opportunities.module').then(m => m.OpportunitiesModule) },
  { path: 'applications', loadChildren: () => import('./features/applications/applications.module').then(m => m.ApplicationsModule) },
  { path: 'messages', loadChildren: () => import('./features/messages/messages.module').then(m => m.MessagesModule) },
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
