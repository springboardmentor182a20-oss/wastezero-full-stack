import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage extends Document {
  recipient_id: mongoose.Types.ObjectId;
  sender_id?: mongoose.Types.ObjectId;
  subject: string;
  content: string;
  message_type: 'application_accepted' | 'application_rejected' | 'custom';
  application_id?: mongoose.Types.ObjectId;
  is_read: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const MessageSchema: Schema = new Schema<IMessage>({
  recipient_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sender_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  subject: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  message_type: {
    type: String,
    enum: ['application_accepted', 'application_rejected', 'custom'],
    default: 'custom'
  },
  application_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application'
  },
  is_read: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for better query performance
MessageSchema.index({ recipient_id: 1, createdAt: -1 });
MessageSchema.index({ is_read: 1 });

export const Message = mongoose.model<IMessage>('Message', MessageSchema);
