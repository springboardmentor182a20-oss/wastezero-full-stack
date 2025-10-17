import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatMessage {
  sender_id: string;
  content: string;
  timestamp: Date;
  is_read: boolean;
}

export interface Chat {
  _id: string;
  application_id: any;
  volunteer_id: any;
  ngo_id: any;
  messages: ChatMessage[];
  last_message_at: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiUrl = 'http://localhost:5000/api/chats';

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getMyChats(): Observable<any> {
    return this.http.get<any>(this.apiUrl, { headers: this.getHeaders() });
  }

  getChatByApplication(applicationId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/application/${applicationId}`, { 
      headers: this.getHeaders() 
    });
  }

  sendMessage(applicationId: string, content: string): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/application/${applicationId}/message`,
      { content },
      { headers: this.getHeaders() }
    );
  }

  markMessagesAsRead(applicationId: string): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/application/${applicationId}/read`,
      {},
      { headers: this.getHeaders() }
    );
  }
}
