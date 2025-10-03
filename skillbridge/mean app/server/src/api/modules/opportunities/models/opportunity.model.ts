// models/opportunity.model.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IOpportunity extends Document {
  ngo_id: mongoose.Types.ObjectId;   // reference to NGO (user who posted it)
  title: string;
  description: string;
  required_skills: string[];         // array of skills
  duration: string;                  // e.g., "3 weeks", "10 hours/week"
  location: string;
  status: 'open' | 'closed';         // default: open
  date: Date;                        // optional posted/created date
}

const OpportunitySchema: Schema = new Schema(
  {
    ngo_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    required_skills: { type: [String], required: true },
    duration: { type: String, required: true },
    location: { type: String, required: true },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    date: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model<IOpportunity>('Opportunity', OpportunitySchema);
