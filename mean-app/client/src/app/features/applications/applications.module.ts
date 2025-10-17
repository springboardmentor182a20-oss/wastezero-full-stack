import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { ApplicationsRoutingModule } from './applications-routing.module';
import { ApplicationsComponent } from './applications.component';
import { ApplicationsService } from './applications.service';

@NgModule({
  declarations: [
    ApplicationsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    ApplicationsRoutingModule
  ],
  providers: [
    ApplicationsService
  ]
})
export class ApplicationsModule { }
