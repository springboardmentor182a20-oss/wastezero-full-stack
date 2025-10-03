import mongoose, { Schema } from "mongoose";

const OpportunitySchema = new Schema({
  title: { type: String, required: true },
  description: String,
  tags: [String],
  location: String,
  duration: String,
  status: { type: String, default: 'Open' },
  createdBy: String
}, { timestamps: true });

const Opportunity = mongoose.model('Opportunity', OpportunitySchema);
export default Opportunity;
