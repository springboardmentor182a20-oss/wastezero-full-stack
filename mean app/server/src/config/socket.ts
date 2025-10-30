import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { MessageService } from '../api/modules/message/message.service';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  user?: any;
}

export class SocketService {
  private io: SocketIOServer;
  private userSockets: Map<string, string[]> = new Map(); // userId -> socketIds[]

  constructor(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: ['http://localhost:4200', 'http://localhost:64291', 'http://localhost:64106'],
        methods: ['GET', 'POST'],
        credentials: true
      }
    });

    this.setupMiddleware();
    this.setupEventHandlers();
  }

  private setupMiddleware(): void {
    // Authentication middleware for socket connections
    this.io.use(async (socket: AuthenticatedSocket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
        
        if (!token) {
          return next(new Error('Authentication token not provided'));
        }

        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
        
        // Get user from database
        const user = await User.findById(decoded.userId);
        
        if (!user) {
          return next(new Error('User not found'));
        }

        if (!user.isEmailVerified) {
          return next(new Error('Email not verified'));
        }

        socket.userId = decoded.userId;
        socket.user = user;
        next();
      } catch (error) {
        console.error('Socket authentication error:', error);
        next(new Error('Authentication failed'));
      }
    });
  }

  private setupEventHandlers(): void {
    this.io.on('connection', (socket: AuthenticatedSocket) => {
      console.log(`User ${socket.userId} connected with socket ${socket.id}`);
      
      // Add socket to user's socket list
      this.addUserSocket(socket.userId!, socket.id);

      // Join user to their personal room for direct messaging
      socket.join(`user:${socket.userId}`);

      socket.on('send_message', async (data) => {
        try {
          await this.handleSendMessage(socket, data);
        } catch (error) {
          console.error('Error handling send_message:', error);
          socket.emit('error', { message: 'Failed to send message' });
        }
      });

     
      socket.on('join_conversation', (data) => {
        try {
          this.handleJoinConversation(socket, data);
        } catch (error) {
          console.error('Error handling join_conversation:', error);
          socket.emit('error', { message: 'Failed to join conversation' });
        }
      });

      
      socket.on('leave_conversation', (data) => {
        try {
          this.handleLeaveConversation(socket, data);
        } catch (error) {
          console.error('Error handling leave_conversation:', error);
        }
      });

     
      socket.on('typing_start', (data) => {
        try {
          this.handleTypingStart(socket, data);
        } catch (error) {
          console.error('Error handling typing_start:', error);
        }
      });

      socket.on('typing_stop', (data) => {
        try {
          this.handleTypingStop(socket, data);
        } catch (error) {
          console.error('Error handling typing_stop:', error);
        }
      });

     
      socket.on('mark_as_read', async (data) => {
        try {
          await this.handleMarkAsRead(socket, data);
        } catch (error) {
          console.error('Error handling mark_as_read:', error);
          socket.emit('error', { message: 'Failed to mark message as read' });
        }
      });

    
      socket.on('user_online', () => {
        try {
          this.handleUserOnline(socket);
        } catch (error) {
          console.error('Error handling user_online:', error);
        }
      });

      socket.on('disconnect', () => {
        console.log(`User ${socket.userId} disconnected from socket ${socket.id}`);
        this.removeUserSocket(socket.userId!, socket.id);
        this.handleUserOffline(socket);
      });
    });
  }

  private async handleSendMessage(socket: AuthenticatedSocket, data: any): Promise<void> {
    const { receiver_id, content } = data;

    if (!receiver_id || !content) {
      socket.emit('error', { message: 'Receiver ID and content are required' });
      return;
    }

    if (!content.trim()) {
      socket.emit('error', { message: 'Message content cannot be empty' });
      return;
    }

    if (socket.userId === receiver_id) {
      socket.emit('error', { message: 'Cannot send message to yourself' });
      return;
    }

    try {
    
      const message = await MessageService.sendMessage({
        sender_id: socket.userId!,
        receiver_id,
        content: content.trim()
      });

   
      socket.emit('message_sent', {
        success: true,
        message
      });

    
      socket.to(`user:${receiver_id}`).emit('new_message', {
        message
      });

      const conversationRoom = this.getConversationRoom(socket.userId!, receiver_id);
      socket.to(conversationRoom).emit('conversation_message', {
        message
      });

    } catch (error: any) {
      console.error('Error sending message:', error);
      socket.emit('error', { 
        message: error.message || 'Failed to send message' 
      });
    }
  }

  private handleJoinConversation(socket: AuthenticatedSocket, data: any): void {
    const { otherUserId } = data;

    if (!otherUserId) {
      socket.emit('error', { message: 'Other user ID is required' });
      return;
    }

    if (socket.userId === otherUserId) {
      socket.emit('error', { message: 'Cannot join conversation with yourself' });
      return;
    }

    const conversationRoom = this.getConversationRoom(socket.userId!, otherUserId);
    socket.join(conversationRoom);

    socket.emit('conversation_joined', {
      conversationRoom,
      otherUserId
    });

    // Notify other user that someone joined the conversation
    socket.to(`user:${otherUserId}`).emit('user_joined_conversation', {
      userId: socket.userId,
      conversationRoom
    });
  }

  private handleLeaveConversation(socket: AuthenticatedSocket, data: any): void {
    const { otherUserId } = data;

    if (!otherUserId) {
      return;
    }

    const conversationRoom = this.getConversationRoom(socket.userId!, otherUserId);
    socket.leave(conversationRoom);

    socket.emit('conversation_left', {
      conversationRoom,
      otherUserId
    });

    // Notify other user that someone left the conversation
    socket.to(`user:${otherUserId}`).emit('user_left_conversation', {
      userId: socket.userId,
      conversationRoom
    });
  }

  private handleTypingStart(socket: AuthenticatedSocket, data: any): void {
    const { otherUserId } = data;

    if (!otherUserId || socket.userId === otherUserId) {
      return;
    }

    // Notify the other user that current user is typing
    socket.to(`user:${otherUserId}`).emit('user_typing', {
      userId: socket.userId,
      username: socket.user?.username,
      isTyping: true
    });
  }

  private handleTypingStop(socket: AuthenticatedSocket, data: any): void {
    const { otherUserId } = data;

    if (!otherUserId || socket.userId === otherUserId) {
      return;
    }

    // Notify the other user that current user stopped typing
    socket.to(`user:${otherUserId}`).emit('user_typing', {
      userId: socket.userId,
      username: socket.user?.username,
      isTyping: false
    });
  }

  private async handleMarkAsRead(socket: AuthenticatedSocket, data: any): Promise<void> {
    const { messageId } = data;

    if (!messageId) {
      socket.emit('error', { message: 'Message ID is required' });
      return;
    }

    try {
      const message = await MessageService.markAsRead(messageId, socket.userId!);

      if (!message) {
        socket.emit('error', { message: 'Message not found or already read' });
        return;
      }

      // Confirm to the user
      socket.emit('message_read', {
        messageId,
        success: true
      });

      // Notify the sender that their message was read
      socket.to(`user:${message.sender_id}`).emit('message_read_by_receiver', {
        messageId,
        readBy: socket.userId
      });

    } catch (error: any) {
      console.error('Error marking message as read:', error);
      socket.emit('error', { 
        message: error.message || 'Failed to mark message as read' 
      });
    }
  }

  private handleUserOnline(socket: AuthenticatedSocket): void {
    // Broadcast to all other users that this user is online
    socket.broadcast.emit('user_online', {
      userId: socket.userId,
      username: socket.user?.username
    });
  }

  private handleUserOffline(socket: AuthenticatedSocket): void {
    // Check if user has other active connections
    const userSocketIds = this.userSockets.get(socket.userId!) || [];
    
    if (userSocketIds.length === 0) {
      // User is completely offline, broadcast to all other users
      socket.broadcast.emit('user_offline', {
        userId: socket.userId,
        username: socket.user?.username
      });
    }
  }

  private getConversationRoom(userId1: string, userId2: string): string {
    // Create a consistent room name regardless of user order
    const sortedIds = [userId1, userId2].sort();
    return `conversation:${sortedIds[0]}:${sortedIds[1]}`;
  }

  private addUserSocket(userId: string, socketId: string): void {
    const socketIds = this.userSockets.get(userId) || [];
    socketIds.push(socketId);
    this.userSockets.set(userId, socketIds);
  }

  private removeUserSocket(userId: string, socketId: string): void {
    const socketIds = this.userSockets.get(userId) || [];
    const updatedSocketIds = socketIds.filter(id => id !== socketId);
    
    if (updatedSocketIds.length === 0) {
      this.userSockets.delete(userId);
    } else {
      this.userSockets.set(userId, updatedSocketIds);
    }
  }

  // Public method to send message to specific user (can be called from REST API)
  public sendToUser(userId: string, event: string, data: any): void {
    this.io.to(`user:${userId}`).emit(event, data);
  }

  // Public method to get online users
  public getOnlineUsers(): string[] {
    return Array.from(this.userSockets.keys());
  }

  // Public method to check if user is online
  public isUserOnline(userId: string): boolean {
    return this.userSockets.has(userId);
  }
}