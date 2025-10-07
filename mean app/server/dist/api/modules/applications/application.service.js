"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rejectApplication = exports.acceptApplication = exports.getApplicationsByQuery = exports.getApplicationById = exports.createApplication = void 0;
const applications_model_1 = __importDefault(require("./applications.model"));
const mongoose_1 = __importDefault(require("mongoose"));
// TODO: Import your actual User model from the correct location
// Example: import User from "../user/user.model"
// For now, creating a basic User model - replace this with your actual User model
const userSchema = new mongoose_1.default.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true },
    // Add other user fields as needed
}, { timestamps: true });
const User = mongoose_1.default.models.User || mongoose_1.default.model("User", userSchema);
// Business logic for creating an application
const createApplication = async (userID, content, skills) => {
    // Find user - assuming userID contains the user's _id or identifier
    const user = await User.findById(userID);
    if (!user) {
        throw new Error("User not found");
    }
    // Create application with optional skills
    const applicationData = {
        user: user._id,
        content: content
    };
    if (skills && Array.isArray(skills)) {
        applicationData.skills = skills;
    }
    const application = new applications_model_1.default(applicationData);
    await application.save();
    return application;
};
exports.createApplication = createApplication;
// Get application by ID
const getApplicationById = async (id) => {
    if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid application ID");
    }
    const application = await applications_model_1.default.findById(id).populate('user', 'username email');
    if (!application) {
        throw new Error("Application not found");
    }
    return application;
};
exports.getApplicationById = getApplicationById;
// Get applications by query (with pagination and filtering)
const getApplicationsByQuery = async (filters, page, limit) => {
    const filter = {};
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
    const applications = await applications_model_1.default.find(filter)
        .populate('user', 'username email')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });
    const total = await applications_model_1.default.countDocuments(filter);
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
exports.getApplicationsByQuery = getApplicationsByQuery;
// Accept application
const acceptApplication = async (id) => {
    if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid application ID");
    }
    const application = await applications_model_1.default.findByIdAndUpdate(id, {
        accepted: true,
        viewed: true // Mark as viewed when accepting
    }, { new: true }).populate('user', 'username email');
    if (!application) {
        throw new Error("Application not found");
    }
    return application;
};
exports.acceptApplication = acceptApplication;
// Reject application
const rejectApplication = async (id) => {
    if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid application ID");
    }
    const application = await applications_model_1.default.findByIdAndUpdate(id, {
        accepted: false,
        viewed: true // Mark as viewed when rejecting
    }, { new: true }).populate('user', 'username email');
    if (!application) {
        throw new Error("Application not found");
    }
    return application;
};
exports.rejectApplication = rejectApplication;
