import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["volunteer", "ngo"], required: true },
  skills: { type: [String], default: [] },
  location: { type: String },
  bio: { type: String },

  // NGO specific
  organization_name: { type: String },
  organization_description: { type: String },
  website_url: { type: String }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
