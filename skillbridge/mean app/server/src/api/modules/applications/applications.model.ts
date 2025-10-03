import mongoose, { Document, Schema } from "mongoose";

// Interface for Application document
export interface IApplication extends Document {
    user: mongoose.Types.ObjectId;
    content: string;
    skills: string[];
    viewed: boolean;
    accepted: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User is required"],
        index: true
    },
    content: {
        type: String,
        required: [true, "Content is required"],
        trim: true,
        minlength: [10, "Content must be at least 10 characters long"],
        maxlength: [2000, "Content cannot exceed 2000 characters"]
    },
    skills: [{
        type: String,
        trim: true
    }],
    viewed: {
        type: Boolean, 
        default: false,
        index: true
    },
    accepted: {
        type: Boolean, 
        default: false,
        index: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Add indexes for better query performance
ApplicationSchema.index({ user: 1, createdAt: -1 });
ApplicationSchema.index({ viewed: 1, accepted: 1 });

export default mongoose.model<IApplication>("Applications", ApplicationSchema);