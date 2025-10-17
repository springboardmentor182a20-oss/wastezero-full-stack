import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { OpportunitiesRoutingModule } from './opportunities-routing.module';
import { OpportunitiesComponent } from './opportunities.component';
import { ManageOpportunitiesComponent } from './manage-opportunities.component';
import { OpportunitiesService } from './opportunities.service';

@NgModule({
  declarations: [
    OpportunitiesComponent,
    ManageOpportunitiesComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    OpportunitiesRoutingModule
  ],
  providers: [
    OpportunitiesService
  ]
})
export class OpportunitiesModule { }
