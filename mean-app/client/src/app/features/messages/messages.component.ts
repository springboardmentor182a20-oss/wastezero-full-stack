import { Component, OnInit, OnDestroy } from '@angular/core';
import { Message, MessagesService } from './messages.service';
import { SocketService } from './socket.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.scss']
})
export class MessagesComponent implements OnInit, OnDestroy {
  messages: Message[] = [];
  filteredMessages: Message[] = [];
  selectedFilter: 'all' | 'unread' | 'accepted' | 'rejected' = 'all';
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  userRole: string = '';
  
  // WebSocket subscriptions
  private newMessageSubscription?: Subscription;
  private unreadCountSubscription?: Subscription;

  constructor(
    private messagesService: MessagesService,
    public socketService: SocketService,  // Made public to access in template
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserInfo();
    this.loadMessages();
    this.connectToWebSocket();
    this.setupRealtimeListeners();
  }

  ngOnDestroy(): void {
    // Clean up subscriptions
    if (this.newMessageSubscription) {
      this.newMessageSubscription.unsubscribe();
    }
    if (this.unreadCountSubscription) {
      this.unreadCountSubscription.unsubscribe();
    }
    
    // Don't disconnect socket here - let it persist for other components
  }

  connectToWebSocket(): void {
    const token = localStorage.getItem('token');
    if (token && !this.socketService.isConnected()) {
      this.socketService.connect(token);
      console.log('WebSocket connection initiated from messages component');
    }
  }

  setupRealtimeListeners(): void {
    // Listen for new messages
    this.newMessageSubscription = this.socketService.onNewMessage().subscribe({
      next: (response) => {
        console.log('📨 New message received via WebSocket:', response);
        
        if (response.success && response.data) {
          // Add new message to the list
          this.messages.unshift(response.data);
          this.applyFilters();
          
          // Show notification
          this.showSuccessMessage('New message received!');
          
          // Play sound or show browser notification (optional)
          this.showBrowserNotification(response.data);
        }
      },
      error: (error) => {
        console.error('Error receiving WebSocket message:', error);
      }
    });

    // Listen for unread count updates
    this.unreadCountSubscription = this.socketService.onUnreadCountUpdate().subscribe({
      next: (data) => {
        console.log('📬 Unread count updated:', data.count);
        // You can emit this to a shared service or update UI badge
      },
      error: (error) => {
        console.error('Error receiving unread count:', error);
      }
    });
  }

  showBrowserNotification(message: Message): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification('New Message', {
        body: message.subject,
        icon: '/assets/logo.png',
        badge: '/assets/logo.png'
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
  }

  showSuccessMessage(msg: string): void {
    this.successMessage = msg;
    setTimeout(() => {
      this.successMessage = '';
    }, 3000);
  }

  loadUserInfo(): void {
    const user = localStorage.getItem('currentUser');
    if (user) {
      const userData = JSON.parse(user);
      this.userRole = userData.role;
    }
  }

  loadMessages(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.messagesService.getMyMessages().subscribe({
      next: (response) => {
        console.log('Messages response:', response);
        if (response.success) {
          this.messages = Array.isArray(response.data) ? response.data : [response.data];
          this.applyFilters();
        } else {
          this.errorMessage = response.message || 'Failed to load messages';
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading messages:', error);
        this.errorMessage = error.error?.message || 'Failed to load messages';
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.messages];

    if (this.selectedFilter === 'unread') {
      filtered = filtered.filter(msg => !msg.is_read);
    } else if (this.selectedFilter === 'accepted') {
      filtered = filtered.filter(msg => msg.message_type === 'application_accepted');
    } else if (this.selectedFilter === 'rejected') {
      filtered = filtered.filter(msg => msg.message_type === 'application_rejected');
    }

    // Sort by newest first
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    this.filteredMessages = filtered;
  }

  onFilterChange(filter: 'all' | 'unread' | 'accepted' | 'rejected'): void {
    this.selectedFilter = filter;
    this.applyFilters();
  }

  markAsRead(message: Message): void {
    if (message.is_read) return;

    this.messagesService.markAsRead(message._id).subscribe({
      next: (response) => {
        if (response.success) {
          message.is_read = true;
          this.applyFilters();
        }
      },
      error: (error) => {
        console.error('Error marking message as read:', error);
      }
    });
  }

  markAllAsRead(): void {
    this.messagesService.markAllAsRead().subscribe({
      next: (response) => {
        if (response.success) {
          this.messages.forEach(msg => msg.is_read = true);
          this.successMessage = 'All messages marked as read';
          this.applyFilters();
          setTimeout(() => this.successMessage = '', 3000);
        }
      },
      error: (error) => {
        console.error('Error marking all as read:', error);
        this.errorMessage = 'Failed to mark all as read';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  deleteMessage(messageId: string): void {
    if (!confirm('Are you sure you want to delete this message?')) return;

    this.messagesService.deleteMessage(messageId).subscribe({
      next: (response) => {
        if (response.success) {
          this.messages = this.messages.filter(msg => msg._id !== messageId);
          this.successMessage = 'Message deleted';
          this.applyFilters();
          setTimeout(() => this.successMessage = '', 3000);
        }
      },
      error: (error) => {
        console.error('Error deleting message:', error);
        this.errorMessage = 'Failed to delete message';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  getFilterCount(filter: 'all' | 'unread' | 'accepted' | 'rejected'): number {
    if (filter === 'all') return this.messages.length;
    if (filter === 'unread') return this.messages.filter(msg => !msg.is_read).length;
    if (filter === 'accepted') return this.messages.filter(msg => msg.message_type === 'application_accepted').length;
    if (filter === 'rejected') return this.messages.filter(msg => msg.message_type === 'application_rejected').length;
    return 0;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getMessageIcon(messageType: string): string {
    if (messageType === 'application_accepted') return '✅';
    if (messageType === 'application_rejected') return '❌';
    return '📩';
  }

  openChat(applicationId: string): void {
    // Navigate to chat page for this application
    this.router.navigate(['/messages/chat', applicationId]);
  }
}

