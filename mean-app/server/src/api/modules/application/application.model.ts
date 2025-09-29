import mongoose, { Schema, Document } from 'mongoose';

export interface IApplication extends Document {
  opportunity_id: mongoose.Types.ObjectId;
  volunteer_id: mongoose.Types.ObjectId;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt?: Date;
  updatedAt?: Date;
}

const ApplicationSchema: Schema = new Schema<IApplication>({
  opportunity_id: { 
    type: Schema.Types.ObjectId, 
    ref: 'Opportunity', 
    required: true 
  },
  volunteer_id: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['pending', 'accepted', 'rejected'], 
    default: 'pending' 
  }
}, { 
  timestamps: true 
});

// Create compound index to prevent duplicate applications
ApplicationSchema.index({ opportunity_id: 1, volunteer_id: 1 }, { unique: true });

const Application = mongoose.model<IApplication>('Application', ApplicationSchema);
export default Application;