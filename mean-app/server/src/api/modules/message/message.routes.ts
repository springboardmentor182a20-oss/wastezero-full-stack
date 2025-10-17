import { Router } from 'express';
import { authenticateToken } from '../../middlewares/auth.middleware';
import {
  getMyMessages,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteMessage
} from './message.controller';

const router = Router();

// Get all messages for current user
router.get('/', authenticateToken, getMyMessages);

// Get unread count
router.get('/unread/count', authenticateToken, getUnreadCount);

// Mark message as read
router.put('/:id/read', authenticateToken, markAsRead);

// Mark all as read
router.put('/read-all', authenticateToken, markAllAsRead);

// Delete message
router.delete('/:id', authenticateToken, deleteMessage);

export default router;
