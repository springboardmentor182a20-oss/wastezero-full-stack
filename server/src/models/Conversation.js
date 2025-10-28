// server/models/Conversation.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const conversationSchema = new Schema(
  {
    participants: [
      {
        item: {
          type: Schema.Types.ObjectId,
          required: true,
          refPath: 'participants.onModel',
        },
        onModel: {
          type: String,
          required: true,
          enum: ['Volunteer', 'Ngo'],
        },
      },
    ],
    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: 'Message',
    },
    // To store unread counts per user { userId: count }
    unreadCounts: {
      type: Map,
      of: Number,
      default: {},
    },
    // Store which users have starred this convo
    starredBy: [
      {
        type: Schema.Types.ObjectId,
      },
    ],
    // Store which users have archived this convo
    archivedBy: [
      {
        type: Schema.Types.ObjectId,
      },
    ],
  },
  { timestamps: true } // Adds createdAt and updatedAt
);

// Helper to find a conversation between two specific users
conversationSchema.statics.findOrCreate = async function (
  sender,
  receiver
) {
  let conversation = await this.findOne({
    $and: [
      { 'participants.item': sender.item, 'participants.onModel': sender.onModel },
      { 'participants.item': receiver.item, 'participants.onModel': receiver.onModel },
    ],
  });

  if (!conversation) {
    conversation = await this.create({
      participants: [sender, receiver],
      // Initialize unread counts for both users
      unreadCounts: {
        [sender.item]: 0,
        [receiver.item]: 0,
      }
    });
  }
  return conversation;
};

const Conversation = mongoose.model('Conversation', conversationSchema);
export default Conversation;