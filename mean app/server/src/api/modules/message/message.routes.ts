import express from 'express';
import { authenticate } from '../../../middleware/auth';
import {
  sendMessage,
  getUserMessages,
  getConversation,
  searchMessages,
  markAsRead,
  getUnreadCount,
  getRecentConversations
} from './message.controller';

const router = express.Router();

router.use(authenticate);

router.post('/', sendMessage);

router.get('/', getUserMessages);

router.get('/search', searchMessages);

router.get('/unread-count', getUnreadCount);

router.get('/conversations', getRecentConversations);

router.get('/conversation/:otherUserId', getConversation);

router.put('/:messageId/read', markAsRead);

export default router;