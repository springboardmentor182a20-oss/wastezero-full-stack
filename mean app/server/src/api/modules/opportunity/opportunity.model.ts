import { Schema, model, Document, Types } from "mongoose";

export interface IOpportunity extends Document {
<<<<<<< Updated upstream
  ngo_id: Types.ObjectId;
=======
  id: string;
>>>>>>> Stashed changes
  ngo_id: Types.ObjectId;  // ✅ change here
  title: string;
  description: string;
  required_skills: string[];
  duration?: string;
  location?: string;
  status: "open" | "closed";
}

const opportunitySchema = new Schema<IOpportunity>({
  _id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  ngo_id : { type: Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  required_skills: { type: [String], required: true },
  duration: { type: String },
  location: { type: String },
  status: { type: String, enum: ["open", "closed"], default: "open" },
});

export default model<IOpportunity>("Opportunity", opportunitySchema);

