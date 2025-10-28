// client/src/app/dashboards/volunteer-dashboard/volunteer-dashboard.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { VolunteerSidebar } from './components/sidebar/sidebar';
import { TopBar } from './components/topbar/topbar';
import { UiService } from '../../services/ui.service'; // <-- ADDED
import { Observable } from 'rxjs'; // <-- ADDED
import { SettingsModal } from './components/settings-modal/settings-modal'; // <-- ADDED

@Component({
  selector: 'app-volunteer-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    VolunteerSidebar,
    TopBar,
    SettingsModal, // <-- ADDED
  ],
  templateUrl: './volunteer-dashboard.component.html',
  styleUrls: ['./volunteer-dashboard.component.css'],
})
export class VolunteerDashboardComponent {
  isSettingsModalOpen$: Observable<boolean>; // <-- ADDED

  constructor(private uiService: UiService) {
    this.isSettingsModalOpen$ = this.uiService.settingsModalVisible$; // <-- ADDED
  }
}