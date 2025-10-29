import { Request, Response } from 'express';
import { Chat } from './chat.model';
import mongoose from 'mongoose';

// Import io instance (will be set after server initialization)
let io: any = null;

export const setSocketIOForChat = (socketIO: any) => {
  io = socketIO;
};

// Get all chats for current user
export const getMyChats = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    // Find chats based on role
    const query = userRole === 'volunteer' 
      ? { volunteer_id: userId }
      : { ngo_id: userId };

    const chats = await Chat.find(query)
      .populate('volunteer_id', 'name email')
      .populate('ngo_id', 'name email')
      .populate('application_id')
      .populate({
        path: 'application_id',
        populate: {
          path: 'opportunity_id',
          select: 'title'
        }
      })
      .sort({ last_message_at: -1 });

    return res.status(200).json({
      success: true,
      message: 'Chats retrieved successfully',
      data: chats
    });
  } catch (error) {
    console.error('Error getting chats:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get single chat by application ID
export const getChatByApplication = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { applicationId } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({ success: false, message: 'Invalid application ID' });
    }

    const chat = await Chat.findOne({ application_id: applicationId })
      .populate('volunteer_id', 'name email')
      .populate('ngo_id', 'name email')
      .populate({
        path: 'application_id',
        populate: {
          path: 'opportunity_id',
          select: 'title description'
        }
      });

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    // Verify user is part of this chat
    if (chat.volunteer_id._id.toString() !== userId && chat.ngo_id._id.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    return res.status(200).json({
      success: true,
      data: chat
    });
  } catch (error) {
    console.error('Error getting chat:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Send message in chat
export const sendMessage = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { applicationId } = req.params;
    const { content } = req.body;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!content || content.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message content is required' });
    }

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({ success: false, message: 'Invalid application ID' });
    }

    // Find or create chat
    let chat = await Chat.findOne({ application_id: applicationId });

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found. Application must be accepted first.' });
    }

    // Verify user is part of this chat
    if (chat.volunteer_id.toString() !== userId && chat.ngo_id.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Add message to chat
    chat.messages.push({
      sender_id: new mongoose.Types.ObjectId(userId),
      content: content.trim(),
      timestamp: new Date(),
      is_read: false
    } as any);

    chat.last_message_at = new Date();
    await chat.save();

    // Populate for response
    await chat.populate('volunteer_id', 'name email');
    await chat.populate('ngo_id', 'name email');

    // Get the newly added message
    const newMessage = chat.messages[chat.messages.length - 1];

    // Emit real-time message via Socket.io
    if (io) {
      const recipientId = chat.volunteer_id._id.toString() === userId 
        ? chat.ngo_id._id.toString()
        : chat.volunteer_id._id.toString();

      io.to(`user:${recipientId}`).emit('new-chat-message', {
        success: true,
        chatId: chat._id,
        applicationId: chat.application_id,
        message: newMessage,
        sender: userId === chat.volunteer_id._id.toString() ? chat.volunteer_id : chat.ngo_id
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Message sent successfully',
      data: {
        chatId: chat._id,
        message: newMessage
      }
    });
  } catch (error) {
    console.error('Error sending message:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Mark messages as read
export const markMessagesAsRead = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { applicationId } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const chat = await Chat.findOne({ application_id: applicationId });

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    // Mark all messages from other user as read
    chat.messages.forEach((msg: any) => {
      if (msg.sender_id.toString() !== userId && !msg.is_read) {
        msg.is_read = true;
      }
    });

    await chat.save();

    return res.status(200).json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Create chat when application is accepted (helper function)
export const createChatForApplication = async (
  applicationId: string,
  volunteerId: string,
  ngoId: string
) => {
  try {
    // Check if chat already exists
    const existingChat = await Chat.findOne({ application_id: applicationId });
    if (existingChat) {
      return existingChat;
    }

    const chat = new Chat({
      application_id: applicationId,
      volunteer_id: volunteerId,
      ngo_id: ngoId,
      messages: [],
      last_message_at: new Date()
    });

    await chat.save();
    return chat;
  } catch (error) {
    console.error('Error creating chat:', error);
    throw error;
  }
};
