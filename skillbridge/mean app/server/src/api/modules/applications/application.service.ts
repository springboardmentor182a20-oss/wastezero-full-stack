import Application from "./applications.model";
import mongoose from "mongoose";

// TODO: Import your actual User model from the correct location
// Example: import User from "../user/user.model"
// For now, creating a basic User model - replace this with your actual User model
const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true },
    // Add other user fields as needed
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);

// Interfaces for better type safety
interface FilterOptions {
    viewed?: boolean;
    accepted?: boolean;
    userId?: string;
    skills?: any;
}

interface PaginationResult {
    applications: any[];
    pagination: {
        current: number;
        limit: number;
        total: number;
        pages: number;
    };
}

// Business logic for creating an application
export const createApplication = async (userID: any, content: string, skills?: string[]) => {
    // Find user - assuming userID contains the user's _id or identifier
    const user = await User.findById(userID);

    if (!user) {
        throw new Error("User not found");
    }

    // Create application with optional skills
    const applicationData: any = {
        user: user._id,
        content: content
    };

    if (skills && Array.isArray(skills)) {
        applicationData.skills = skills;
    }

    const application = new Application(applicationData);
    await application.save();

    return application;
};

// Get application by ID
export const getApplicationById = async (id: string) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid application ID");
    }

    const application = await Application.findById(id).populate('user', 'username email');

    if (!application) {
        throw new Error("Application not found");
    }

    return application;
};

// Get applications by query (with pagination and filtering)
export const getApplicationsByQuery = async (
    filters: FilterOptions,
    page: number,
    limit: number
): Promise<PaginationResult> => {
    const filter: any = {};
    
    // Add filters based on query parameters
    if (filters.viewed !== undefined) {
        filter.viewed = filters.viewed;
    }
    
    if (filters.accepted !== undefined) {
        filter.accepted = filters.accepted;
    }
    
    if (filters.userId) {
        filter.user = filters.userId;
    }
    
    if (filters.skills) {
        const skillsArray = Array.isArray(filters.skills) ? filters.skills : [filters.skills];
        filter.skills = { $in: skillsArray };
    }

    const skip = (page - 1) * limit;

    const applications = await Application.find(filter)
        .populate('user', 'username email')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

    const total = await Application.countDocuments(filter);

    return {
        applications,
        pagination: {
            current: page,
            limit: limit,
            total,
            pages: Math.ceil(total / limit)
        }
    };
};

// Accept application
export const acceptApplication = async (id: string) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid application ID");
    }

    const application = await Application.findByIdAndUpdate(
        id,
        { 
            accepted: true,
            viewed: true // Mark as viewed when accepting
        },
        { new: true }
    ).populate('user', 'username email');

    if (!application) {
        throw new Error("Application not found");
    }

    return application;
};

// Reject application
export const rejectApplication = async (id: string) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid application ID");
    }

    const application = await Application.findByIdAndUpdate(
        id,
        { 
            accepted: false,
            viewed: true // Mark as viewed when rejecting
        },
        { new: true }
    ).populate('user', 'username email');

    if (!application) {
        throw new Error("Application not found");
    }

    return application;
};