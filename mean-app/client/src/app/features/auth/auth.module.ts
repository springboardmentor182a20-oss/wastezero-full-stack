import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
 group-A-features/unittesting-SatyaMythri
import { HttpClientModule } from '@angular/common/http';

 main-group-A
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AuthRoutingModule } from './auth-routing.module';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { VerificationComponent } from './verification/verification.component';

@NgModule({
  declarations: [LoginComponent, RegisterComponent, VerificationComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, AuthRoutingModule]
})
export class AuthModule {}
