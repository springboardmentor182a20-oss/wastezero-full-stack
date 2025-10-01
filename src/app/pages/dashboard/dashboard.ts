import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard">
      <nav class="navbar">
        <h1>SmartBridge Dashboard</h1>
        <div class="nav-actions">
          <span class="user-info">Welcome, {{ currentUser?.email }}</span>
          <button (click)="logout()" class="logout-btn">Logout</button>
        </div>
      </nav>
      
      <div class="dashboard-content">
        <div class="welcome-section">
          <h2>Welcome to SmartBridge!</h2>
          <p *ngIf="currentUser?.role === 'ngo'">
            You are logged in as an NGO. Manage your organization and connect with volunteers.
          </p>
          <p *ngIf="currentUser?.role === 'volunteer'">
            You are logged in as a Volunteer. Find opportunities to help and make a difference.
          </p>
        </div>
        
        <div class="features-grid">
          <div class="feature-card" *ngIf="currentUser?.role === 'ngo'">
            <h3>Manage Organization</h3>
            <p>Update your organization details and post volunteer opportunities.</p>
          </div>
          
          <div class="feature-card" *ngIf="currentUser?.role === 'volunteer'">
            <h3>Find Opportunities</h3>
            <p>Browse available volunteer opportunities and apply to help.</p>
          </div>
          
          <div class="feature-card">
            <h3>Messages</h3>
            <p>Connect with other users and coordinate activities.</p>
          </div>
          
          <div class="feature-card">
            <h3>Profile</h3>
            <p>Update your profile information and preferences.</p>
          </div>
        </div>
      </div>
    </div>
    <button class="opportunities-btn" (click)="onOpportunitiesClick()">
      Opportunities
    </button>
  `,
  styles: [`
    .dashboard {
      min-height: 100vh;
      background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
    }
    
    .navbar {
      background: rgba(255,255,255,0.95);
      padding: 1rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .navbar h1 {
      color: #1b5e20;
      margin: 0;
      font-size: 1.8rem;
    }
    
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    
    .user-info {
      color: #333;
      font-weight: 500;
    }
    
    .logout-btn {
      background: #dc3545;
      color: white;
      border: none;
      border-radius: 6px;
      padding: 8px 16px;
      cursor: pointer;
      font-weight: 500;
      transition: background 0.2s;
    }
    
    .logout-btn:hover {
      background: #c82333;
    }
    
    .dashboard-content {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .welcome-section {
      background: rgba(255,255,255,0.95);
      border-radius: 15px;
      padding: 2rem;
      margin-bottom: 2rem;
      text-align: center;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }
    
    .welcome-section h2 {
      color: #1b5e20;
      margin-bottom: 1rem;
      font-size: 2.2rem;
    }
    
    .welcome-section p {
      color: #333;
      font-size: 1.1rem;
      margin: 0;
    }
    
    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }
    
    .feature-card {
      background: rgba(255,255,255,0.95);
      border-radius: 15px;
      padding: 2rem;
      text-align: center;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
      transition: transform 0.2s;
    }
    
    .feature-card:hover {
      transform: translateY(-5px);
    }
    
    .feature-card h3 {
      color: #1b5e20;
      margin-bottom: 1rem;
      font-size: 1.4rem;
    }
    
    .feature-card p {
      color: #666;
      margin: 0;
      line-height: 1.6;
    }
    .opportunities-btn {
      position: fixed;
      right: 2rem;
      bottom: 2rem;
      background: #1b5e20;
      color: #fff;
      border: none;
      border-radius: 50px;
      padding: 1rem 2rem;
      font-size: 1.2rem;
      font-weight: 600;
      box-shadow: 0 4px 20px rgba(0,0,0,0.15);
      cursor: pointer;
      z-index: 1000;
      transition: background 0.2s, transform 0.2s;
    }
    .opportunities-btn:hover {
      background: #43e97b;
      color: #1b5e20;
      transform: translateY(-3px) scale(1.05);
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser: any = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    
    if (!this.currentUser) {
      this.router.navigate(['/login']);
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
  
  onOpportunitiesClick() {
    this.router.navigate(['/opportunities']);
  }
}
