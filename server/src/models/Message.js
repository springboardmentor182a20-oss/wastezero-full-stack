// server/models/Message.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const messageSchema = new Schema(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
    },
    sender: {
      item: {
        type: Schema.Types.ObjectId,
        required: true,
        refPath: 'sender.onModel',
      },
      onModel: {
        type: String,
        required: true,
        enum: ['Volunteer', 'Ngo'],
      },
    },
    receiver: {
      item: {
        type: Schema.Types.ObjectId,
        required: true,
        refPath: 'receiver.onModel',
      },
      onModel: {
        type: String,
        required: true,
        enum: ['Volunteer', 'Ngo'],
      },
    },
    content: {
      type: String,
      trim: true,
      required: true,
    },
  },
  { timestamps: true } // Adds createdAt and updatedAt
);

const Message = mongoose.model('Message', messageSchema);
export default Message;