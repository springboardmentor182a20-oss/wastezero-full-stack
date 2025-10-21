import Message, { IMessage } from '../../../models/Message';
import User from '../../../models/User';
import { Types } from 'mongoose';

export interface ICreateMessageData {
  sender_id: string;
  receiver_id: string;
  content: string;
}

export interface IMessageSearchParams {
  userId: string;
  search?: string;
  conversationWith?: string;
  page?: number;
  limit?: number;
}

export interface IConversationParams {
  userId: string;
  otherUserId: string;
  page?: number;
  limit?: number;
}

export class MessageService {
  
  // Send a new message
  static async sendMessage(messageData: ICreateMessageData): Promise<IMessage> {
    try {
      // Validate that both users exist
      const [sender, receiver] = await Promise.all([
        User.findById(messageData.sender_id),
        User.findById(messageData.receiver_id)
      ]);

      if (!sender) {
        throw new Error('Sender not found');
      }

      if (!receiver) {
        throw new Error('Receiver not found');
      }

      // Create the message
      const message = new Message({
        sender_id: new Types.ObjectId(messageData.sender_id),
        receiver_id: new Types.ObjectId(messageData.receiver_id),
        content: messageData.content.trim(),
        timestamp: new Date()
      });

      await message.save();

      // Populate sender and receiver details
      await message.populate([
        { path: 'sender_id', select: 'username email' },
        { path: 'receiver_id', select: 'username email' }
      ]);

      return message;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  // Get messages for a user (inbox/outbox)
  static async getUserMessages(userId: string, page: number = 1, limit: number = 20): Promise<{
    messages: IMessage[];
    totalCount: number;
    currentPage: number;
    totalPages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Get messages where user is sender or receiver
      const query = {
        $or: [
          { sender_id: new Types.ObjectId(userId) },
          { receiver_id: new Types.ObjectId(userId) }
        ]
      };

      const [messages, totalCount] = await Promise.all([
        Message.find(query)
          .populate('sender_id', 'username email')
          .populate('receiver_id', 'username email')
          .sort({ timestamp: -1 })
          .skip(skip)
          .limit(limit),
        Message.countDocuments(query)
      ]);

      return {
        messages,
        totalCount,
        currentPage: page,
        totalPages: Math.ceil(totalCount / limit)
      };
    } catch (error) {
      console.error('Error getting user messages:', error);
      throw error;
    }
  }

  // Get conversation between two users
  static async getConversation(params: IConversationParams): Promise<{
    messages: IMessage[];
    totalCount: number;
    currentPage: number;
    totalPages: number;
  }> {
    try {
      const { userId, otherUserId, page = 1, limit = 50 } = params;
      const skip = (page - 1) * limit;

      const query = {
        $or: [
          {
            sender_id: new Types.ObjectId(userId),
            receiver_id: new Types.ObjectId(otherUserId)
          },
          {
            sender_id: new Types.ObjectId(otherUserId),
            receiver_id: new Types.ObjectId(userId)
          }
        ]
      };

      const [messages, totalCount] = await Promise.all([
        Message.find(query)
          .populate('sender_id', 'username email')
          .populate('receiver_id', 'username email')
          .sort({ timestamp: -1 })
          .skip(skip)
          .limit(limit),
        Message.countDocuments(query)
      ]);

      return {
        messages: messages.reverse(), // Show oldest first in conversation
        totalCount,
        currentPage: page,
        totalPages: Math.ceil(totalCount / limit)
      };
    } catch (error) {
      console.error('Error getting conversation:', error);
      throw error;
    }
  }

  // Search messages
  static async searchMessages(params: IMessageSearchParams): Promise<{
    messages: IMessage[];
    totalCount: number;
    currentPage: number;
    totalPages: number;
  }> {
    try {
      const { userId, search, conversationWith, page = 1, limit = 20 } = params;
      const skip = (page - 1) * limit;

      // Base query - user must be sender or receiver
      let query: any = {
        $or: [
          { sender_id: new Types.ObjectId(userId) },
          { receiver_id: new Types.ObjectId(userId) }
        ]
      };

      // Add text search if provided
      if (search) {
        query.content = { $regex: search, $options: 'i' };
      }

      // Filter by conversation partner if provided
      if (conversationWith) {
        const conversationQuery = {
          $or: [
            {
              sender_id: new Types.ObjectId(userId),
              receiver_id: new Types.ObjectId(conversationWith)
            },
            {
              sender_id: new Types.ObjectId(conversationWith),
              receiver_id: new Types.ObjectId(userId)
            }
          ]
        };

        // Combine with existing query
        query = { $and: [query, conversationQuery] };
      }

      const [messages, totalCount] = await Promise.all([
        Message.find(query)
          .populate('sender_id', 'username email')
          .populate('receiver_id', 'username email')
          .sort({ timestamp: -1 })
          .skip(skip)
          .limit(limit),
        Message.countDocuments(query)
      ]);

      return {
        messages,
        totalCount,
        currentPage: page,
        totalPages: Math.ceil(totalCount / limit)
      };
    } catch (error) {
      console.error('Error searching messages:', error);
      throw error;
    }
  }

  // Mark message as read
  static async markAsRead(messageId: string, userId: string): Promise<IMessage | null> {
    try {
      // Only allow receiver to mark message as read
      const message = await Message.findOneAndUpdate(
        { 
          _id: new Types.ObjectId(messageId),
          receiver_id: new Types.ObjectId(userId),
          isRead: false
        },
        { isRead: true },
        { new: true }
      ).populate([
        { path: 'sender_id', select: 'username email' },
        { path: 'receiver_id', select: 'username email' }
      ]);

      return message;
    } catch (error) {
      console.error('Error marking message as read:', error);
      throw error;
    }
  }

  // Get unread message count
  static async getUnreadCount(userId: string): Promise<number> {
    try {
      const count = await Message.countDocuments({
        receiver_id: new Types.ObjectId(userId),
        isRead: false
      });

      return count;
    } catch (error) {
      console.error('Error getting unread count:', error);
      throw error;
    }
  }

  // Get user's recent conversations
  static async getRecentConversations(userId: string, limit: number = 10): Promise<any[]> {
    try {
      const conversations = await Message.aggregate([
        {
          $match: {
            $or: [
              { sender_id: new Types.ObjectId(userId) },
              { receiver_id: new Types.ObjectId(userId) }
            ]
          }
        },
        {
          $addFields: {
            otherUser: {
              $cond: {
                if: { $eq: ['$sender_id', new Types.ObjectId(userId)] },
                then: '$receiver_id',
                else: '$sender_id'
              }
            }
          }
        },
        {
          $sort: { timestamp: -1 }
        },
        {
          $group: {
            _id: '$otherUser',
            lastMessage: { $first: '$$ROOT' },
            unreadCount: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ['$receiver_id', new Types.ObjectId(userId)] },
                      { $eq: ['$isRead', false] }
                    ]
                  },
                  then: 1,
                  else: 0
                }
              }
            }
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'otherUserInfo'
          }
        },
        {
          $unwind: '$otherUserInfo'
        },
        {
          $project: {
            _id: 1,
            lastMessage: 1,
            unreadCount: 1,
            otherUser: {
              id: '$otherUserInfo._id',
              username: '$otherUserInfo.username',
              email: '$otherUserInfo.email'
            }
          }
        },
        {
          $sort: { 'lastMessage.timestamp': -1 }
        },
        {
          $limit: limit
        }
      ]);

      return conversations;
    } catch (error) {
      console.error('Error getting recent conversations:', error);
      throw error;
    }
  }
}