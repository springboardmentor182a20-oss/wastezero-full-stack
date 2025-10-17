import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { SocketService } from '../messages/socket.service';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  is_verified: boolean;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  private originalUserId: string | null = null;

  constructor(
    private router: Router,
    private socketService: SocketService
  ) {}

  ngOnInit() {
    // Get user data from localStorage
    const userData = localStorage.getItem('currentUser');
    if (userData) {
      this.currentUser = JSON.parse(userData);
      this.originalUserId = this.currentUser?.id || null;
      
      // Initialize WebSocket connection for real-time messaging
      this.initializeWebSocket();
    } else {
      // If no user data, redirect to login
      this.router.navigate(['/auth/login']);
    }

    // Listen for localStorage changes from other tabs
    window.addEventListener('storage', this.handleStorageChange.bind(this));
  }

  ngOnDestroy() {
    // Clean up event listener
    window.removeEventListener('storage', this.handleStorageChange.bind(this));
    
    // Disconnect WebSocket when leaving dashboard
    this.socketService.disconnect();
  }

  initializeWebSocket(): void {
    const token = localStorage.getItem('token');
    if (token && !this.socketService.isConnected()) {
      this.socketService.connect(token);
      console.log('🔌 WebSocket initialized from dashboard');
    }
  }

  handleStorageChange(event: StorageEvent) {
    // Check if currentUser was modified
    if (event.key === 'currentUser') {
      const newUserData = event.newValue;
      
      if (!newUserData) {
        // User logged out in another tab
        console.warn('⚠️ User logged out in another tab');
        alert('You have been logged out in another tab. Please login again.');
        this.router.navigate(['/auth/login']);
        return;
      }

      const newUser = JSON.parse(newUserData);
      
      // Check if user switched accounts
      if (this.originalUserId && newUser.id !== this.originalUserId) {
        console.warn('⚠️ Account switched in another tab!', {
          original: this.originalUserId,
          new: newUser.id,
          originalRole: this.currentUser?.role,
          newRole: newUser.role
        });
        
        alert(`Account switched from ${this.currentUser?.role} to ${newUser.role} in another tab. This page will reload.`);
        window.location.reload();
      }
    }
  }

  logout() {
    // Clear user data
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('token');
    
    // Redirect to login
    this.router.navigate(['/auth/login']);
  }
}