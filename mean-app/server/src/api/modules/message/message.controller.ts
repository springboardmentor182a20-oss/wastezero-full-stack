import { Request, Response } from 'express';
import { Message } from './message.model';

// Import io instance (will be set after server initialization)
let io: any = null;

export const setSocketIO = (socketIO: any) => {
  io = socketIO;
};

// Get all messages for current user
export const getMyMessages = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const messages = await Message.find({ recipient_id: userId })
      .populate('sender_id', 'name email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Messages retrieved successfully',
      data: messages
    });
  } catch (error) {
    console.error('Error getting messages:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get unread message count
export const getUnreadCount = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const count = await Message.countDocuments({
      recipient_id: userId,
      is_read: false
    });

    return res.status(200).json({
      success: true,
      count
    });
  } catch (error) {
    console.error('Error getting unread count:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Mark message as read
export const markAsRead = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const message = await Message.findOneAndUpdate(
      { _id: id, recipient_id: userId },
      { is_read: true },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Message marked as read',
      data: message
    });
  } catch (error) {
    console.error('Error marking message as read:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Mark all messages as read
export const markAllAsRead = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    await Message.updateMany(
      { recipient_id: userId, is_read: false },
      { is_read: true }
    );

    return res.status(200).json({
      success: true,
      message: 'All messages marked as read'
    });
  } catch (error) {
    console.error('Error marking all as read:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Delete message
export const deleteMessage = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const message = await Message.findOneAndDelete({
      _id: id,
      recipient_id: userId
    });

    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Message deleted'
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Create message (system/auto-generated)
export const createMessage = async (
  recipientId: string,
  senderId: string | null,
  subject: string,
  content: string,
  messageType: 'application_accepted' | 'application_rejected' | 'custom' = 'custom',
  applicationId?: string
) => {
  try {
    const message = new Message({
      recipient_id: recipientId,
      sender_id: senderId,
      subject,
      content,
      message_type: messageType,
      application_id: applicationId
    });

    await message.save();
    
    // Populate sender details for real-time emission
    await message.populate('sender_id', 'name email role');
    
    // Emit real-time message to recipient via Socket.io
    if (io) {
      io.to(`user:${recipientId}`).emit('new-message', {
        success: true,
        data: message
      });
      
      // Also emit unread count update
      const unreadCount = await Message.countDocuments({
        recipient_id: recipientId,
        is_read: false
      });
      
      io.to(`user:${recipientId}`).emit('unread-count', {
        count: unreadCount
      });
    }
    
    return message;
  } catch (error) {
    console.error('Error creating message:', error);
    throw error;
  }
};
