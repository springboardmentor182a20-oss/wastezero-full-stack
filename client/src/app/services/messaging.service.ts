// client/src/app/services/messaging.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * @Injectable is a decorator that marks a class as available to be provided and injected
 * as a dependency. It is provided at the root level, making it a singleton service
 * used for handling all application-wide messaging API calls.
 */
@Injectable({
  providedIn: 'root',
})
export class MessagingService {
  /**
   * Defines the base API endpoint for messaging operations.
   * This URL works with your proxy.conf.json setup to route to the backend server.
   * If you don't use a proxy, this should be changed to include the full server address
   * (e.g., http://localhost:5000/api/messages).
   */
  private apiUrl = '/api/messages';

  /**
   * Initializes the service and injects the HttpClient for making HTTP requests.
   * @param http The Angular HttpClient instance.
   */
  constructor(private http: HttpClient) {}

  /**
   * Fetches the list of all conversations associated with the currently logged-in user.
   * This typically uses a GET request to the base API URL.
   *
   * @returns An Observable that emits an array of conversation objects.
   */
  getConversations(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}`);
  }

  /**
   * Fetches all individual messages belonging to a specific conversation.
   * This uses a GET request with the conversation ID appended to the URL.
   *
   * @param conversationId The unique identifier of the conversation to retrieve messages for.
   * @returns An Observable that emits an array of message objects.
   */
  getMessages(conversationId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${conversationId}`);
  }

  /**
   * Sends a new message from the current user to a specified recipient.
   * This uses a POST request, sending the recipient details and message content in the body.
   *
   * @param receiverId The unique database ID (`_id`) of the recipient (e.g., an NGO or Volunteer).
   * @param receiverModel The type/schema of the recipient ("Ngo" or "Volunteer"), required by the backend.
   * @param content The actual text content of the message.
   * @returns An Observable that emits the response object, typically the newly created message or conversation.
   */
  sendMessage(
    receiverId: string,
    receiverModel: string,
    content: string
  ): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}`, {
      receiverId,
      receiverModel,
      content,
    });
  }

  /**
   * Updates the conversation state by toggling the "starred" flag.
   * This uses a PATCH request to a specific endpoint for starring.
   *
   * @param conversationId The unique identifier of the conversation to star/unstar.
   * @returns An Observable that emits the updated conversation object.
   */
  toggleStar(conversationId: string): Observable<any> {
    // The request body is empty ({}) as the operation is implied by the endpoint itself.
    return this.http.patch<any>(`${this.apiUrl}/${conversationId}/star`, {});
  }

  /**
   * Updates the conversation state by toggling the "archived" flag.
   * This uses a PATCH request to a specific endpoint for archiving.
   *
   * @param conversationId The unique identifier of the conversation to archive/unarchive.
   * @returns An Observable that emits the updated conversation object.
   */
  toggleArchive(conversationId: string): Observable<any> {
    // The request body is empty ({}) as the operation is implied by the endpoint itself.
    return this.http.patch<any>(`${this.apiUrl}/${conversationId}/archive`, {});
  }
}