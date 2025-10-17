import express from 'express';
import { 
  getMyChats, 
  getChatByApplication, 
  sendMessage, 
  markMessagesAsRead 
} from './chat.controller';
import { authenticateToken } from '../../middlewares/auth.middleware';

const router = express.Router();

// Get all chats for current user
router.get('/', authenticateToken, getMyChats);

// Get chat by application ID
router.get('/application/:applicationId', authenticateToken, getChatByApplication);

// Send message in chat
router.post('/application/:applicationId/message', authenticateToken, sendMessage);

// Mark messages as read
router.put('/application/:applicationId/read', authenticateToken, markMessagesAsRead);

export default router;
