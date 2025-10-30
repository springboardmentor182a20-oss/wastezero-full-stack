import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  username: string;
  email: string;
  role: "volunteer" | "ngo";
  skillScore?: number;
}

const userSchema = new Schema<IUser>({
  username: { type: String, required: true },
  email: { type: String, required: true },
  role: { type: String, enum: ["volunteer", "ngo"], required: true },
  skillScore: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.models.User || mongoose.model<IUser>("User", userSchema);

