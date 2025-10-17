import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChatService, Chat, ChatMessage } from './chat.service';
import { SocketService } from './socket.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss']
})
export class ChatComponent implements OnInit, OnDestroy {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  chat: Chat | null = null;
  applicationId: string = '';
  newMessage: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';
  currentUserId: string = '';
  currentUserRole: string = '';
  otherUserName: string = '';
  opportunityTitle: string = '';
  isSending: boolean = false;

  private newMessageSubscription?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private chatService: ChatService,
    public socketService: SocketService
  ) {}

  ngOnInit(): void {
    this.loadUserInfo();
    this.ensureSocketConnection();
    this.applicationId = this.route.snapshot.paramMap.get('applicationId') || '';
    
    if (!this.applicationId) {
      this.router.navigate(['/messages']);
      return;
    }

    this.loadChat();
    this.setupRealtimeListeners();
  }

  ensureSocketConnection(): void {
    // Ensure socket is connected before setting up listeners
    if (!this.socketService.isConnected()) {
      const token = localStorage.getItem('token');
      if (token) {
        console.log('🔌 Connecting to WebSocket from chat component...');
        this.socketService.connect(token);
      } else {
        console.error('❌ No token found, cannot connect to WebSocket');
      }
    } else {
      console.log('✅ Socket already connected');
    }
  }

  ngOnDestroy(): void {
    if (this.newMessageSubscription) {
      this.newMessageSubscription.unsubscribe();
    }
  }

  loadUserInfo(): void {
    const user = localStorage.getItem('currentUser');
    if (user) {
      const userData = JSON.parse(user);
      this.currentUserId = userData.id;
      this.currentUserRole = userData.role;
    }
  }

  loadChat(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.chatService.getChatByApplication(this.applicationId).subscribe({
      next: (response) => {
        if (response.success) {
          this.chat = response.data;
          this.extractChatInfo();
          this.markMessagesAsRead();
          setTimeout(() => this.scrollToBottom(), 100);
        } else {
          this.errorMessage = response.message || 'Failed to load chat';
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading chat:', error);
        this.errorMessage = 'Chat not found. Make sure the application is accepted.';
        this.isLoading = false;
      }
    });
  }

  extractChatInfo(): void {
    if (!this.chat) return;

    // Get other user's name
    if (this.currentUserRole === 'volunteer') {
      this.otherUserName = this.chat.ngo_id?.name || 'NGO';
    } else {
      this.otherUserName = this.chat.volunteer_id?.name || 'Volunteer';
    }

    // Get opportunity title
    if (this.chat.application_id?.opportunity_id) {
      this.opportunityTitle = this.chat.application_id.opportunity_id.title;
    }
  }

  setupRealtimeListeners(): void {
    // Wait for socket to connect before setting up listeners
    const setupListeners = () => {
      this.newMessageSubscription = this.socketService.onNewChatMessage().subscribe({
        next: (data) => {
          console.log('📨 New chat message received:', data);
          
          if (data.applicationId === this.applicationId && this.chat) {
            this.chat.messages.push(data.message);
            this.markMessagesAsRead();
            setTimeout(() => this.scrollToBottom(), 100);
          }
        },
        error: (error) => {
          console.error('Error receiving chat message:', error);
        }
      });
    };

    // Check if socket is already connected
    if (this.socketService.isConnected()) {
      setupListeners();
    } else {
      // Wait a bit for socket to connect
      setTimeout(() => {
        if (this.socketService.isConnected()) {
          setupListeners();
        } else {
          console.warn('⚠️ Socket not connected after timeout, real-time messages may not work');
        }
      }, 1000);
    }
  }

  sendMessage(): void {
    if (!this.newMessage.trim() || this.isSending) {
      return;
    }

    this.isSending = true;
    const messageContent = this.newMessage.trim();
    this.newMessage = ''; // Clear input immediately for better UX

    this.chatService.sendMessage(this.applicationId, messageContent).subscribe({
      next: (response) => {
        if (response.success && this.chat) {
          // Add message to local chat (if not already added via WebSocket)
          const exists = this.chat.messages.some(
            (msg: any) => msg._id === response.data.message._id
          );
          
          if (!exists) {
            this.chat.messages.push(response.data.message);
          }
          
          setTimeout(() => this.scrollToBottom(), 100);
        }
        this.isSending = false;
      },
      error: (error) => {
        console.error('Error sending message:', error);
        this.errorMessage = 'Failed to send message. Please try again.';
        this.newMessage = messageContent; // Restore message on error
        this.isSending = false;
        
        setTimeout(() => {
          this.errorMessage = '';
        }, 3000);
      }
    });
  }

  markMessagesAsRead(): void {
    if (!this.chat) return;

    // Check if there are unread messages from the other user
    const hasUnreadMessages = this.chat.messages.some(
      (msg: any) => msg.sender_id !== this.currentUserId && !msg.is_read
    );

    if (hasUnreadMessages) {
      this.chatService.markMessagesAsRead(this.applicationId).subscribe({
        next: () => {
          console.log('Messages marked as read');
        },
        error: (error) => {
          console.error('Error marking messages as read:', error);
        }
      });
    }
  }

  scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = 
          this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.error('Error scrolling to bottom:', err);
    }
  }

  isSentByMe(message: ChatMessage): boolean {
    return message.sender_id === this.currentUserId;
  }

  formatTime(timestamp: Date | string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return date.toLocaleDateString();
    } else if (hours > 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (minutes > 0) {
      return `${minutes} min ago`;
    } else {
      return 'Just now';
    }
  }

  goBack(): void {
    this.router.navigate(['/messages']);
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}
