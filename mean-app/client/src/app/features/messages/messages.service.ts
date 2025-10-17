import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Message {
  _id: string;
  recipient_id: string;
  sender_id?: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  subject: string;
  content: string;
  message_type: 'application_accepted' | 'application_rejected' | 'custom';
  application_id?: string;
  is_read: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MessageResponse {
  success: boolean;
  message: string;
  data: Message | Message[];
}

@Injectable({
  providedIn: 'root'
})
export class MessagesService {
  private apiUrl = 'http://localhost:5000/api/messages';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  // Get all messages for current user
  getMyMessages(): Observable<MessageResponse> {
    return this.http.get<MessageResponse>(this.apiUrl, {
      headers: this.getHeaders()
    });
  }

  // Get unread message count
  getUnreadCount(): Observable<{ success: boolean; count: number }> {
    return this.http.get<{ success: boolean; count: number }>(`${this.apiUrl}/unread/count`, {
      headers: this.getHeaders()
    });
  }

  // Mark message as read
  markAsRead(messageId: string): Observable<MessageResponse> {
    return this.http.put<MessageResponse>(`${this.apiUrl}/${messageId}/read`, {}, {
      headers: this.getHeaders()
    });
  }

  // Mark all messages as read
  markAllAsRead(): Observable<MessageResponse> {
    return this.http.put<MessageResponse>(`${this.apiUrl}/read-all`, {}, {
      headers: this.getHeaders()
    });
  }

  // Delete message
  deleteMessage(messageId: string): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.apiUrl}/${messageId}`, {
      headers: this.getHeaders()
    });
  }
}
