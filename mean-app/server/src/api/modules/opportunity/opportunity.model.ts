import mongoose, { Schema, Document } from 'mongoose';

export interface IOpportunity extends Document {
  ngo_id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  required_skills: string[];
  duration: string;
  location: string;
  status: 'open' | 'closed';
  createdAt?: Date;
  updatedAt?: Date;
}

const OpportunitySchema: Schema = new Schema<IOpportunity>({
  ngo_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  title: { 
    type: String, 
    required: true,
    trim: true
  },
  description: { 
    type: String, 
    required: true 
  },
  required_skills: [{ 
    type: String, 
    required: true 
  }],
  duration: { 
    type: String, 
    required: true 
  },
  location: { 
    type: String, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['open', 'closed'], 
    default: 'open' 
  }
}, {
  timestamps: true
});

// Index for better query performance
OpportunitySchema.index({ ngo_id: 1 });
OpportunitySchema.index({ status: 1 });
OpportunitySchema.index({ location: 1 });
OpportunitySchema.index({ required_skills: 1 });

export const Opportunity = mongoose.model<IOpportunity>('Opportunity', OpportunitySchema);