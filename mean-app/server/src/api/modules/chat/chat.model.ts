import mongoose, { Schema, Document } from 'mongoose';

export interface IChat extends Document {
  application_id: mongoose.Types.ObjectId;
  volunteer_id: mongoose.Types.ObjectId;
  ngo_id: mongoose.Types.ObjectId;
  messages: {
    sender_id: mongoose.Types.ObjectId;
    content: string;
    timestamp: Date;
    is_read: boolean;
  }[];
  last_message_at: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const ChatSchema: Schema = new Schema<IChat>({
  application_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true,
    unique: true // One chat per application
  },
  volunteer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ngo_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  messages: [{
    sender_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    is_read: {
      type: Boolean,
      default: false
    }
  }],
  last_message_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better performance
ChatSchema.index({ application_id: 1 });
ChatSchema.index({ volunteer_id: 1, last_message_at: -1 });
ChatSchema.index({ ngo_id: 1, last_message_at: -1 });

export const Chat = mongoose.model<IChat>('Chat', ChatSchema);
