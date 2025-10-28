// client/src/app/dashboards/ngo-dashboard/components/messages/messages.ts

import { Component, OnInit, inject, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router'; 
import { switchMap, take } from 'rxjs/operators'; 
import { MessagingService } from '../../../../services/messaging.service';
import { AuthService } from '../../../../services/auth.service';
import { timeAgo } from '../../../../utils/time-ago.helper';
import { NgoService } from '../../../../services/ngo.service'; 
import { VolunteerService } from '../../../../services/volunteer.service'; 

@Component({
  selector: 'app-ngo-messages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './messages.html',
  styleUrls: ['./messages.css'],
})
export class NgoMessagesComponent implements OnInit, AfterViewChecked {
  // Inject Services
  messagingService = inject(MessagingService);
  authService = inject(AuthService);
  ngoService = inject(NgoService); 
  private route = inject(ActivatedRoute); 
  private volunteerService = inject(VolunteerService); 

  // ViewChild for auto-scrolling
  @ViewChild('messageArea') private messageAreaRef!: ElementRef;

  conversations: any[] = [];
  filteredConversations: any[] = [];
  messages: any[] = [];
  selectedConversation: any = null;
  newMessageContent: string = '';
  searchTerm: string = '';
  currentUserId: string = '';
  
  // Flag to control scrolling behavior
  private shouldScrollToBottom: boolean = false;

  // --- NEW PROPERTIES FOR MODAL & MOBILE VIEW ---
  showNewMessageModal = false;
  availableVolunteers: any[] = [];
  modalSearchTerm = '';
  isConversationListVisible = true; // Controls which panel is visible on mobile
  // --- END NEW PROPERTIES ---

  ngOnInit(): void {
    // 1. Get current user ID (NGO profile)
    this.authService.getNgoProfile().pipe(
      take(1), 
      // 2. Use switchMap to continue the chain with query params
      switchMap((profile: any) => {
        this.currentUserId = profile._id; 
        // Initial check for mobile size: hide list if a volunteerId is in query params
        if (window.innerWidth <= 768 && this.route.snapshot.queryParams['volunteerId']) {
          this.isConversationListVisible = false;
        }
        return this.route.queryParams; 
      })
    ).subscribe({
      next: (params) => {
        const volunteerId = params['volunteerId'];
        this.loadConversations(volunteerId);
      },
      error: (err: any) => {
        console.error('Failed to get NGO profile or process route params:', err);
      },
    });
  }

  ngAfterViewChecked(): void {
    // Auto-scroll logic for new messages
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false; // Reset the flag
    }
  }

  /**
   * Loads all conversations for the NGO.
   * @param volunteerIdToSelect Optional ID of a volunteer to auto-select a chat.
   */
  loadConversations(volunteerIdToSelect: string | null = null): void {
    this.messagingService.getConversations().subscribe({
      next: (data) => {
        this.conversations = data;
        this.filteredConversations = data;

        // Check for query param to auto-select chat
        if (volunteerIdToSelect) {
          this.autoSelectConversation(volunteerIdToSelect);
        }
      },
      error: (err) => {
        console.error('Error loading conversations:', err);
      }
    });
  }

  /**
   * Attempts to find an existing conversation or creates a temporary one for a volunteer.
   * @param volunteerId The ID of the volunteer to chat with.
   */
  autoSelectConversation(volunteerId: string): void {
    const existingConvo = this.conversations.find(c => 
      c.participant.item._id === volunteerId && c.participant.onModel === 'Volunteer'
    );

    if (existingConvo) {
      this.selectConversation(existingConvo);
    } else {
      // No existing conversation, fetch volunteer details to create a temporary chat view
      this.volunteerService.getVolunteerById(volunteerId).subscribe({
        next: (volunteer: any) => {
          if (volunteer) {
            this.selectVolunteerForNewChat(volunteer);
          } else {
            console.error('Volunteer not found for ID:', volunteerId);
          }
        },
        error: (err: any) => { 
          console.error('Error fetching volunteer details for auto-select:', err);
        }
      });
    }
  }

  /**
   * Filters the conversation list based on the search term.
   */
  filterConversations(): void {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.filteredConversations = this.conversations;
      return;
    }
    this.filteredConversations = this.conversations.filter(convo => 
      this.getParticipantName(convo.participant).toLowerCase().includes(term)
    );
  }

  /**
   * Selects a conversation and loads its messages.
   * @param convo The conversation object to select.
   */
  selectConversation(convo: any): void {
    // Prevent unnecessary reload if the same conversation is clicked
    if (this.selectedConversation?.participant?.item?._id === convo.participant.item._id && 
        this.selectedConversation?.participant?.onModel === convo.participant.onModel) return; 
    
    this.selectedConversation = convo;
    this.messages = [];
    this.shouldScrollToBottom = true; // Flag to scroll when messages load

    // ✅ MOBILE CHANGE: Hide the list when a conversation is selected on mobile
    if (window.innerWidth <= 768) {
      this.isConversationListVisible = false;
    }
    
    // Only load messages if a conversation ID exists (i.e., it's not a temporary new chat)
    if (convo._id) {
      this.messagingService.getMessages(convo._id).subscribe({
        next: (data) => {
          this.messages = data;
          const localConvo = this.conversations.find(c => c._id === convo._id);
          if (localConvo) localConvo.unreadCount = 0; // Clear unread count on select
          this.shouldScrollToBottom = true; // Ensure scroll after messages are rendered
        },
        error: (err) => {
          console.error('Error loading messages:', err);
        }
      });
    }
  }

  /**
   * Sends a new message to the selected conversation participant.
   */
  sendMessage(): void {
    const content = this.newMessageContent.trim();
    if (content === '' || !this.selectedConversation) {
      return;
    }

    const receiver = this.selectedConversation.participant;
    const isNewChat = !this.selectedConversation._id;

    this.messagingService
      .sendMessage(
        receiver.item._id,
        receiver.onModel,
        content
      )
      .subscribe({
        next: (newMessage) => {
          this.messages.push(newMessage);
          this.newMessageContent = '';
          this.shouldScrollToBottom = true; // Flag to scroll after new message

          // Logic to handle new conversation creation
          if (isNewChat) {
            // After first message, conversation is created in backend. Reload and auto-select it.
            this.loadConversations(receiver.item._id);
          }
        },
        error: (err) => {
          console.error('Error sending message:', err);
        }
      });
  }

  /**
   * Scrolls the message area to the bottom.
   */
  scrollToBottom(): void {
    try {
      if (this.messageAreaRef) {
        this.messageAreaRef.nativeElement.scrollTop = this.messageAreaRef.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.error('Could not scroll to bottom:', err);
    }
  }
  
  /**
   * Toggles the visibility of the conversation list on mobile devices.
   * @param showList If true, shows the list; if false, shows the chat panel.
   */
  toggleConversationList(showList: boolean): void {
    if (window.innerWidth <= 768) {
      this.isConversationListVisible = showList;
      if (showList) {
        this.selectedConversation = null; // Clear selected chat when going back to list
      }
    }
  }

  // --- NEW MESSAGE MODAL METHODS ---

  openNewMessageModal(): void {
    this.modalSearchTerm = '';
    this.ngoService.getVolunteersForMessaging().subscribe({
      next: (volunteers) => {
        // Filter out volunteers we already have a conversation with
        const existingVolunteerIds = new Set(
          this.conversations.map(c => c.participant.item._id)
        );
        this.availableVolunteers = volunteers.filter(
          (v: any) => !existingVolunteerIds.has(v._id)
        );
        this.showNewMessageModal = true;
      },
      error: (err) => {
        console.error('Error fetching available volunteers:', err);
        alert('Failed to load volunteers for new message. Please try again.');
      }
    });
  }

  closeNewMessageModal(): void {
    this.showNewMessageModal = false;
  }

  selectVolunteerForNewChat(volunteer: any): void {
    // Create a "temporary" conversation object
    this.selectedConversation = {
      _id: null, // No ID yet, indicates a new chat
      participant: {
        item: volunteer,
        onModel: 'Volunteer'
      },
      // Provide necessary fields for the UI to display the participant's name/image
      updatedAt: new Date().toISOString(),
      lastMessage: { content: 'Start a new chat' } 
    };
    this.messages = []; // Clear messages
    this.newMessageContent = '';
    
    // ✅ MOBILE CHANGE: Hide the list and show chat when starting a new chat
    if (window.innerWidth <= 768) {
      this.isConversationListVisible = false;
    }

    this.closeNewMessageModal();
  }

  get filteredVolunteers(): any[] {
    if (!this.modalSearchTerm) {
      return this.availableVolunteers;
    }
    const term = this.modalSearchTerm.toLowerCase();
    return this.availableVolunteers.filter(v => 
      `${v.firstName} ${v.lastName}`.toLowerCase().includes(term) ||
      v.email.toLowerCase().includes(term)
    );
  }

  // --- UTILITY METHODS ---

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
  
  // --- PLACEHOLDER / UNDER-CONSTRUCTION METHODS ---

  showContactInfo(type: 'phone' | 'email'): void {
    if (!this.selectedConversation || !this.selectedConversation.participant.item) {
      alert(`The participant details are unavailable.`);
      return;
    }
    
    const item = this.selectedConversation.participant.item;
    
    if (type === 'phone') {
      const phone = item.profile?.contactPhone || item.profile?.phone;
      alert(`⚠️ Feature Under Construction ⚠️\nPhone: ${phone ? phone : 'Not available'}`);
    } else {
      const email = item.email;
      alert(`⚠️ Feature Under Construction ⚠️\nEmail: ${email ? email : 'Not available'}`);
    }
  }

  showBroadcast(): void {
    alert('⚠️ Broadcast feature is under construction! ⚠️');
  }
}