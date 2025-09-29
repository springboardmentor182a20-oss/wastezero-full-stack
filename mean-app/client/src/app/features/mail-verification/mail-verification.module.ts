import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MailVerificationComponent } from './mail-verification.component';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', component: MailVerificationComponent }
];

@NgModule({
  declarations: [MailVerificationComponent],
  imports: [CommonModule, RouterModule.forChild(routes)]
})
export class MailVerificationModule {}
