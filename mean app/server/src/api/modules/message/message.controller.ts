import express from 'express';
import { MessageService } from './message.service';

// Interface for authenticated request
interface AuthenticatedRequest extends express.Request {
  userId?: string;
}

// Send a message
export const sendMessage = async (req: AuthenticatedRequest, res: any): Promise<void> => {
  try {
    const { receiver_id, content } = req.body;
    const sender_id = req.userId!;

 
    if (!receiver_id || !content) {
      res.status(400).json({
        success: false,
        message: 'Receiver ID and content are required'
      });
      return;
    }

    if (!content.trim()) {
      res.status(400).json({
        success: false,
        message: 'Message content cannot be empty'
      });
      return;
    }

    if (sender_id === receiver_id) {
      res.status(400).json({
        success: false,
        message: 'Cannot send message to yourself'
      });
      return;
    }

    const message = await MessageService.sendMessage({
      sender_id,
      receiver_id,
      content
    });

   
    const socketService = (global as any).socketService;
    if (socketService) {
      socketService.sendToUser(receiver_id, 'new_message', { message });
    }

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: { message }
    });
  } catch (error: any) {
    console.error('Send message error:', error);
    
    if (error.message === 'Sender not found' || error.message === 'Receiver not found') {
      res.status(404).json({
        success: false,
        message: error.message
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Failed to send message'
    });
  }
};

// Get user's messages 
export const getUserMessages = async (req: AuthenticatedRequest, res: any): Promise<void> => {
  try {
    const userId = req.userId!;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    // Validate pagination parameters
    if (page < 1 || limit < 1 || limit > 100) {
      res.status(400).json({
        success: false,
        message: 'Invalid pagination parameters'
      });
      return;
    }

    const result = await MessageService.getUserMessages(userId, page, limit);

    res.status(200).json({
      success: true,
      message: 'Messages retrieved successfully',
      data: result
    });
  } catch (error: any) {
    console.error('Get user messages error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve messages'
    });
  }
};

// Get conversation between two users
export const getConversation = async (req: AuthenticatedRequest, res: any): Promise<void> => {
  try {
    const userId = req.userId!;
    const { otherUserId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;

    // Validate parameters
    if (!otherUserId) {
      res.status(400).json({
        success: false,
        message: 'Other user ID is required'
      });
      return;
    }

    if (userId === otherUserId) {
      res.status(400).json({
        success: false,
        message: 'Cannot get conversation with yourself'
      });
      return;
    }

    if (page < 1 || limit < 1 || limit > 100) {
      res.status(400).json({
        success: false,
        message: 'Invalid pagination parameters'
      });
      return;
    }

    const result = await MessageService.getConversation({
      userId,
      otherUserId,
      page,
      limit
    });

    res.status(200).json({
      success: true,
      message: 'Conversation retrieved successfully',
      data: result
    });
  } catch (error: any) {
    console.error('Get conversation error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve conversation'
    });
  }
};

// Search messages
export const searchMessages = async (req: AuthenticatedRequest, res: any): Promise<void> => {
  try {
    const userId = req.userId!;
    const { search, conversationWith } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    // Validate search parameters
    if (!search && !conversationWith) {
      res.status(400).json({
        success: false,
        message: 'Search query or conversation partner is required'
      });
      return;
    }

    if (page < 1 || limit < 1 || limit > 100) {
      res.status(400).json({
        success: false,
        message: 'Invalid pagination parameters'
      });
      return;
    }

    const result = await MessageService.searchMessages({
      userId,
      search: search as string,
      conversationWith: conversationWith as string,
      page,
      limit
    });

    res.status(200).json({
      success: true,
      message: 'Messages search completed',
      data: result
    });
  } catch (error: any) {
    console.error('Search messages error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to search messages'
    });
  }
};

// Mark message as read
export const markAsRead = async (req: AuthenticatedRequest, res: any): Promise<void> => {
  try {
    const userId = req.userId!;
    const { messageId } = req.params;

    if (!messageId) {
      res.status(400).json({
        success: false,
        message: 'Message ID is required'
      });
      return;
    }

    const message = await MessageService.markAsRead(messageId, userId);

    if (!message) {
      res.status(404).json({
        success: false,
        message: 'Message not found or already read'
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Message marked as read',
      data: { message }
    });
  } catch (error: any) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to mark message as read'
    });
  }
};

// Get unread message count
export const getUnreadCount = async (req: AuthenticatedRequest, res: any): Promise<void> => {
  try {
    const userId = req.userId!;
    const count = await MessageService.getUnreadCount(userId);

    res.status(200).json({
      success: true,
      message: 'Unread count retrieved successfully',
      data: { unreadCount: count }
    });
  } catch (error: any) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get unread count'
    });
  }
};

// Get recent conversations
export const getRecentConversations = async (req: AuthenticatedRequest, res: any): Promise<void> => {
  try {
    const userId = req.userId!;
    const limit = parseInt(req.query.limit as string) || 10;

    if (limit < 1 || limit > 50) {
      res.status(400).json({
        success: false,
        message: 'Limit must be between 1 and 50'
      });
      return;
    }

    const conversations = await MessageService.getRecentConversations(userId, limit);

    res.status(200).json({
      success: true,
      message: 'Recent conversations retrieved successfully',
      data: { conversations }
    });
  } catch (error: any) {
    console.error('Get recent conversations error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get recent conversations'
    });
  }
};