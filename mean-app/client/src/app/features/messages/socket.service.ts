import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket | null = null;
  private readonly SOCKET_URL = 'http://localhost:5000';

  constructor() {}

  /**
   * Connect to Socket.io server with JWT authentication
   */
  connect(token: string): void {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    this.socket = io(this.SOCKET_URL, {
      auth: {
        token: token
      },
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('✅ Connected to WebSocket server');
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Disconnected from WebSocket server');
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
    });

    this.socket.on('connected', (data) => {
      console.log('WebSocket connection confirmed:', data);
    });
  }

  /**
   * Disconnect from Socket.io server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      console.log('Socket disconnected manually');
    }
  }

  /**
   * Check if socket is connected
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Listen for new messages
   */
  onNewMessage(): Observable<any> {
    return new Observable(observer => {
      if (!this.socket) {
        observer.error('Socket not connected');
        return;
      }

      this.socket.on('new-message', (data) => {
        observer.next(data);
      });

      // Cleanup
      return () => {
        if (this.socket) {
          this.socket.off('new-message');
        }
      };
    });
  }

  /**
   * Listen for unread count updates
   */
  onUnreadCountUpdate(): Observable<{ count: number }> {
    return new Observable(observer => {
      if (!this.socket) {
        observer.error('Socket not connected');
        return;
      }

      this.socket.on('unread-count', (data) => {
        observer.next(data);
      });

      // Cleanup
      return () => {
        if (this.socket) {
          this.socket.off('unread-count');
        }
      };
    });
  }

  /**
   * Emit typing indicator
   */
  emitTyping(recipientId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('typing', { recipientId });
    }
  }

  /**
   * Emit stop typing indicator
   */
  emitStopTyping(recipientId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('stop-typing', { recipientId });
    }
  }

  /**
   * Listen for typing indicator
   */
  onUserTyping(): Observable<{ senderId: string }> {
    return new Observable(observer => {
      if (!this.socket) {
        observer.error('Socket not connected');
        return;
      }

      this.socket.on('user-typing', (data) => {
        observer.next(data);
      });

      // Cleanup
      return () => {
        if (this.socket) {
          this.socket.off('user-typing');
        }
      };
    });
  }

  /**
   * Listen for new chat messages
   */
  onNewChatMessage(): Observable<any> {
    return new Observable(observer => {
      if (!this.socket) {
        observer.error('Socket not connected');
        return;
      }

      this.socket.on('new-chat-message', (data) => {
        observer.next(data);
      });

      // Cleanup
      return () => {
        if (this.socket) {
          this.socket.off('new-chat-message');
        }
      };
    });
  }

  /**
   * Listen for stop typing indicator
   */
  onUserStopTyping(): Observable<{ senderId: string }> {
    return new Observable(observer => {
      if (!this.socket) {
        observer.error('Socket not connected');
        return;
      }

      this.socket.on('user-stop-typing', (data) => {
        observer.next(data);
      });

      // Cleanup
      return () => {
        if (this.socket) {
          this.socket.off('user-stop-typing');
        }
      };
    });
  }
}
