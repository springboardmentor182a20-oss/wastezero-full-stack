import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { setSocketIO } from '../api/modules/message/message.controller';
import { setSocketIOForChat } from '../api/modules/chat/chat.controller';

const JWT_SECRET = process.env.JWT_SECRET || 'your-default-secret-key';

export const initializeSocket = (httpServer: any) => {
  // Create Socket.io server with CORS
  const io = new Server(httpServer, {
    cors: {
      origin: 'http://localhost:4200',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Store active user connections
  const userSockets = new Map<string, string>(); // userId -> socketId

  // Socket.io authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    console.log('🔐 WebSocket auth attempt, token received:', token ? 'Yes' : 'No');
    
    if (!token) {
      console.log('❌ No token provided');
      return next(new Error('Authentication error: No token provided'));
    }

    try {
      console.log('🔑 Verifying token with secret:', JWT_SECRET.substring(0, 10) + '...');
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      console.log('✅ Token verified successfully. User ID:', decoded.userId);
      socket.data.userId = decoded.userId;
      socket.data.role = decoded.role;
      next();
    } catch (err: any) {
      console.error('❌ Token verification failed:', err.message);
      next(new Error('Authentication error: ' + err.message));
    }
  });

  // Socket.io connection handler
  io.on('connection', (socket) => {
    const userId = socket.data.userId;
    console.log(`✅ User connected via WebSocket: ${userId}`);
    
    // Store user's socket ID
    userSockets.set(userId, socket.id);

    // Join user to their personal room
    socket.join(`user:${userId}`);

    // Send connection confirmation
    socket.emit('connected', { userId });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${userId}`);
      userSockets.delete(userId);
    });

    // Handle typing indicator (optional feature for future chat)
    socket.on('typing', (data) => {
      socket.to(`user:${data.recipientId}`).emit('user-typing', {
        senderId: userId
      });
    });

    // Handle stop typing
    socket.on('stop-typing', (data) => {
      socket.to(`user:${data.recipientId}`).emit('user-stop-typing', {
        senderId: userId
      });
    });
  });

  // Set Socket.io instance in controllers
  setSocketIO(io);
  setSocketIOForChat(io);

  console.log('🔌 WebSocket server initialized');

  return io;
};
