import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { ProfileComponent } from "./components/profile/profile.component";
import { DashboardComponent } from "./components/dashboard/dashboard.component";
import { NavbarComponent } from "./components/navbar/navbar.component";
import { HomeComponent } from "./components/home/home.component";
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    NavbarComponent,
    DashboardComponent,
    ProfileComponent,
    RouterOutlet,
    HomeComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {}
