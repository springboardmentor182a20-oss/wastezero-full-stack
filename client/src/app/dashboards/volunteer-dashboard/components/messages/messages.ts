// client/src/app/dashboards/volunteer-dashboard/components/messages/messages.ts

import { Component, OnInit, inject, ViewChild, ElementRef } from '@angular/core'; // Import ViewChild, ElementRef
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessagingService } from '../../../../services/messaging.service';
import { AuthService } from '../../../../services/auth.service';
import { timeAgo } from '../../../../utils/time-ago.helper';
import { catchError, tap } from 'rxjs/operators'; // Import operators for better RxJS handling
import { of } from 'rxjs'; // Import 'of' to return an observable in case of error

@Component({
  selector: 'app-volunteer-messages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './messages.html',
  styleUrls: ['./messages.css'],
})
export class VolunteerMessagesComponent implements OnInit {
  // Use ViewChild to reference the message area for scrolling
  @ViewChild('messageArea') messageArea!: ElementRef; 

  messagingService = inject(MessagingService);
  authService = inject(AuthService);

  conversations: any[] = [];
  filteredConversations: any[] = [];
  messages: any[] = [];
  selectedConversation: any = null;
  newMessageContent: string = '';
  searchTerm: string = '';
  currentUserId: string = ''; 

  ngOnInit(): void {
    // Fetches volunteer profile and sets the current user ID
    this.authService.getVolunteerProfile().pipe(
      tap(profile => {
        this.currentUserId = profile._id;
        this.loadConversations(); // Load convos *after* getting ID
      }),
      catchError(err => {
        console.error('API Error: Failed to get user profile for messages:', err);
        // In a production app, you might navigate away or show a global error.
        return of(null); // Return observable of null to complete subscription
      })
    ).subscribe();
  }

  loadConversations(): void {
    this.messagingService.getConversations().pipe(
      tap((data) => {
        this.conversations = data;
        this.filteredConversations = data;
      }),
      catchError(err => {
        console.error('API Error: Failed to load conversations:', err);
        return of([]);
      })
    ).subscribe();
  }

  filterConversations(): void {
    const term = this.searchTerm.toLowerCase();
    this.filteredConversations = this.conversations.filter(convo => 
      this.getParticipantName(convo.participant).toLowerCase().includes(term)
    );
  }

  selectConversation(convo: any): void {
    if (this.selectedConversation?._id === convo._id) return; // Prevent re-loading same conversation

    this.selectedConversation = convo;
    this.messages = [];

    this.messagingService.getMessages(convo._id).pipe(
      tap((data) => {
        this.messages = data;
        // Mark as read locally and immediately scroll to bottom
        const localConvo = this.conversations.find(c => c._id === convo._id);
        if (localConvo) localConvo.unreadCount = 0;
        
        // Use a setTimeout to ensure the DOM is rendered before scrolling
        setTimeout(() => this.scrollToBottom(), 0);
      }),
      catchError(err => {
        console.error(`API Error: Failed to load messages for convo ${convo._id}:`, err);
        return of([]);
      })
    ).subscribe();
  }

  sendMessage(): void {
    const content = this.newMessageContent.trim();
    if (content === '' || !this.selectedConversation) {
      return;
    }

    const receiver = this.selectedConversation.participant;
    const originalContent = content; // Keep reference to original content

    this.newMessageContent = ''; // Clear input immediately for better UX

    this.messagingService
      .sendMessage(
        receiver.item._id,
        receiver.onModel,
        originalContent
      )
      .pipe(
        tap((newMessage) => {
          this.messages.push(newMessage);
          this.updateConversationSnippet(newMessage); // Update last message snippet
          this.scrollToBottom();
        }),
        catchError((err) => {
          console.error('API Error: Failed to send message:', err);
          // Revert input field and notify user of failure
          this.newMessageContent = originalContent; 
          alert('Failed to send message. Please try again.');
          return of(null);
        })
      )
      .subscribe();
  }

  /**
   * Updates the local conversation snippet and moves it to the top.
   * @param newMessage The message object returned from the API.
   */
  private updateConversationSnippet(newMessage: any): void {
    const convoIndex = this.conversations.findIndex(c => c._id === this.selectedConversation._id);
    if (convoIndex > -1) {
      const convo = this.conversations[convoIndex];
      convo.lastMessage = { content: newMessage.content };
      convo.updatedAt = newMessage.createdAt;
      
      // Move conversation to the top of the list
      const [movedConvo] = this.conversations.splice(convoIndex, 1);
      this.conversations.unshift(movedConvo);
      this.filterConversations(); // Re-filter to update the view
    }
  }

  /**
   * Helper function to scroll the message area to the bottom.
   */
  private scrollToBottom(): void {
    if (this.messageArea) {
      const element = this.messageArea.nativeElement;
      element.scrollTop = element.scrollHeight;
    }
  }


  // --- Helper Functions (No changes in logic/workflow) ---

  getParticipantName(participant: any): string {
    if (!participant || !participant.item) return 'Unknown User';
    if (participant.onModel === 'Ngo') {
      return participant.item.ngoName;
    }
    return `${participant.item.firstName} ${participant.item.lastName}`;
  }

  getParticipantRole(participant: any): string {
    if (!participant || !participant.item) return 'Unknown';
    if (participant.onModel === 'Ngo') {
      return participant.item.ngoType || 'NGO';
    }
    return participant.item.role || 'Volunteer';
  }

  getParticipantImage(participant: any): string {
    if (!participant || !participant.item) return 'assets/images/logo/logo.png'; 
    const profile = participant.item.profile;
    if (participant.onModel === 'Ngo') {
      return profile?.logoUrl || 'assets/images/logo/logo.png'; 
    }
    return profile?.profilePictureUrl || 'assets/images/logo/logo.png'; 
  }

  formatTime(date: string): string {
    return timeAgo(date);
  }

  showContactInfo(type: 'phone' | 'email'): void {
    if (!this.selectedConversation || !this.selectedConversation.participant.item) return;
    
    const item = this.selectedConversation.participant.item;

    // 🛑 DO NOT expose the passwordHash/password field! 
    
    if (type === 'phone') {
      const phone = item.profile?.contactPhone || item.profile?.phone;
      
      // ⚠️ WARNING: In a production Angular app, replace alert() with a proper Modal/Notification Service.
      alert(phone ? `Phone: ${phone}` : 'Phone number not available.');
    } else {
      const email = item.email;
      
      // ⚠️ WARNING: In a production Angular app, replace alert() with a proper Modal/Notification Service.
      alert(email ? `Email: ${email}` : 'Email not available.');
    }
  }
}