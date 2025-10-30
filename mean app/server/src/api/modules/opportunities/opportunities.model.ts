import { Schema, model, Document } from 'mongoose';

export interface IOpportunity extends Document {
  _id: string;
  title: string;
  description: string;
  organization: string;
  location: string;
  requirements: string[];
  datePosted: Date;
  deadline: Date;
  category: string;
  volunteersNeeded: number;
  volunteersRegistered: number;
  status: 'active' | 'inactive' | 'completed';
}

const opportunitySchema = new Schema<IOpportunity>({
  id : { type: Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  organization: { type: String, required: true },
  location: { type: String, required: true },
  requirements: [{ type: String }],
  datePosted: { type: Date, default: Date.now },
  deadline: { type: Date, required: true },
  category: { type: String, required: true },
  volunteersNeeded: { type: Number, required: true },
  volunteersRegistered: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive', 'completed'], default: 'active' }
});

export default model<IOpportunity>('Opportunity', opportunitySchema);
