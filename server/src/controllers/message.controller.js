// server/controllers/message.controller.js
import Conversation from '../models/Conversation.js'; // <-- Added .js
import Message from '../models/Message.js'; // <-- Added .js
import mongoose from 'mongoose';

// Assumes your authMiddleware.js adds a 'user' object to req
// e.g., req.user = { id: '...', role: 'volunteer' }

// Send a new message
export const sendMessage = async (req, res) => {
  try {
    const { receiverId, receiverModel, content } = req.body;
    const senderId = req.user.id; // From authMiddleware
    
    // Convert 'role' from authMiddleware (e.g., 'ngo') to Model name (e.g., 'Ngo')
    const senderModel = req.user.role.charAt(0).toUpperCase() + req.user.role.slice(1);

    if (!receiverId || !receiverModel || !content) {
      return res.status(400).json({ message: 'Missing required fields.' });
    }

    const sender = { item: senderId, onModel: senderModel };
    const receiver = { item: receiverId, onModel: receiverModel };

    // 1. Find or create the conversation
    const conversation = await Conversation.findOrCreate(sender, receiver);

    // 2. Create the new message
    const newMessage = new Message({
      conversationId: conversation._id,
      sender,
      receiver,
      content,
    });

    // 3. Update conversation's lastMessage and increment unread count
    const unreadCountKey = `unreadCounts.${receiverId}`;
    await conversation.updateOne({
      lastMessage: newMessage._id,
      $inc: { [unreadCountKey]: 1 },
      updatedAt: Date.now(),
    });

    await newMessage.save();

    // 4. Populate sender info for the frontend
    const populatedMessage = await newMessage.populate({
      path: 'sender.item',
      select: 'firstName lastName ngoName profile.logoUrl profile.profilePictureUrl',
    });

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: 'Error sending message', error: error.message });
  }
};

// Get all conversations for the logged-in user
export const getConversations = async (req, res) => {
  try {
    const userId = req.user.id; 

    const conversations = await Conversation.find({
      'participants.item': userId,
      archivedBy: { $ne: userId }, // Don't show archived
    })
      .populate({
        path: 'lastMessage',
        select: 'content createdAt',
      })
      .populate({
        path: 'participants.item',
        select: 'firstName lastName ngoName profile.logoUrl profile.profilePictureUrl role ngoType',
      })
      .sort({ updatedAt: -1 });

    // Format conversations to be frontend-friendly
    const formattedConversations = conversations.map((convo) => {
      // Find the *other* participant
      const otherParticipant = convo.participants.find(
        (p) => p.item._id.toString() !== userId
      );
      
      const unread = convo.unreadCounts.get(userId) || 0;
      const isStarred = convo.starredBy.includes(userId);

      return {
        _id: convo._id,
        lastMessage: convo.lastMessage,
        updatedAt: convo.updatedAt,
        participant: otherParticipant, // This now holds the other user's info
        unreadCount: unread,
        isStarred: isStarred,
      };
    });

    // Sort by starred, then by date
    formattedConversations.sort((a, b) => {
        if (a.isStarred && !b.isStarred) return -1;
        if (!a.isStarred && b.isStarred) return 1;
        return new Date(b.updatedAt) - new Date(a.updatedAt);
    });

    res.status(200).json(formattedConversations);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching conversations', error: error.message });
  }
};

// server/controllers/message.controller.js

// ... (other functions remain the same) ...

// Get all messages for a specific conversation
export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.id;

    // 1. Find all messages
    const messages = await Message.find({ conversationId })
      .populate({
        path: 'sender.item',
        // ✅ FIX: Explicitly include '_id' to ensure the frontend comparison works
        select: '_id firstName lastName ngoName profile.logoUrl profile.profilePictureUrl', 
      })
      .sort({ createdAt: 'asc' });

    // 2. Mark conversation as read (set user's unread count to 0)
    const unreadCountKey = `unreadCounts.${userId}`;
    await Conversation.findByIdAndUpdate(conversationId, {
      $set: { [unreadCountKey]: 0 },
    });

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching messages', error: error.message });
  }
};
// ...

// Star or unstar a conversation
export const toggleStar = async (req, res) => {
    try {
      const { conversationId } = req.params;
      const userId = req.user.id;

      const conversation = await Conversation.findById(conversationId);
      const isStarred = conversation.starredBy.includes(userId);

      const update = isStarred
          ? { $pull: { starredBy: userId } }
          : { $addToSet: { starredBy: userId } };

      await Conversation.findByIdAndUpdate(conversationId, update);
      res.status(200).json({ message: `Conversation ${isStarred ? 'unstarred' : 'starred'}` });
    } catch (error) {
      res.status(500).json({ message: 'Error toggling star', error: error.message });
    }
};

// Archive a conversation
export const toggleArchive = async (req, res) => {
    try {
      const { conversationId } = req.params;
      const userId = req.user.id;

      const conversation = await Conversation.findById(conversationId);
      const isArchived = conversation.archivedBy.includes(userId);

      const update = isArchived
          ? { $pull: { archivedBy: userId } }
          : { $addToSet: { archivedBy: userId } };
      
      await Conversation.findByIdAndUpdate(conversationId, update);
      res.status(200).json({ message: `Conversation ${isArchived ? 'unarchived' : 'archived'}` });
    } catch (error) {
      res.status(500).json({ message: 'Error toggling archive', error: error.message });
    }
};