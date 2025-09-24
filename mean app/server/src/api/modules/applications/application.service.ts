import Application from "./applications.model"
import { Request, Response } from "express"
import mongoose from "mongoose"

// TODO: Import your actual User model from the correct location
// Example: import User from "../user/user.model"
// For now, creating a basic User model - replace this with your actual User model
const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true },
    // Add other user fields as needed
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);
const createApplication = async (req: Request, res: Response) => {
    try {
        const userID = req.user;

        const { content, skills } = req.body;

        // Validate required fields
        if (!content) {
            return res.status(400).json({ message: "Please Provide Valid Information!" });
        }

        if (!userID) {
            return res.status(401).json({ message: "User authentication required!" });
        }

        // Find user - assuming userID contains the user's _id or identifier
        const user = await User.findById(userID);

        if (!user) {
            return res.status(404).json({ message: "User not found! Register Instead." });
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

        res.status(201).json({ 
            message: "Successfully Sent Application",
            data: application
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

// Get application by ID
const getApplicationById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid application ID" });
        }

        const application = await Application.findById(id).populate('user', 'username email');

        if (!application) {
            return res.status(404).json({ message: "Application not found" });
        }

        res.status(200).json({ 
            message: "Application retrieved successfully", 
            data: application 
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Get applications by query (with pagination and filtering)
const getApplicationsByQuery = async (req: Request, res: Response) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            viewed, 
            accepted, 
            userId, 
            skills 
        } = req.query;

        const filter: any = {};
        
        // Add filters based on query parameters
        if (viewed !== undefined) {
            filter.viewed = viewed === 'true';
        }
        
        if (accepted !== undefined) {
            filter.accepted = accepted === 'true';
        }
        
        if (userId) {
            filter.user = userId;
        }
        
        if (skills) {
            const skillsArray = Array.isArray(skills) ? skills : [skills];
            filter.skills = { $in: skillsArray };
        }

        const pageNumber = parseInt(page as string);
        const limitNumber = parseInt(limit as string);
        const skip = (pageNumber - 1) * limitNumber;

        const applications = await Application.find(filter)
            .populate('user', 'username email')
            .skip(skip)
            .limit(limitNumber)
            .sort({ createdAt: -1 });

        const total = await Application.countDocuments(filter);

        res.status(200).json({
            message: "Applications retrieved successfully",
            data: applications,
            pagination: {
                current: pageNumber,
                limit: limitNumber,
                total,
                pages: Math.ceil(total / limitNumber)
            }
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Accept application
const acceptApplication = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid application ID" });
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
            return res.status(404).json({ message: "Application not found" });
        }

        res.status(200).json({
            message: "Application accepted successfully",
            data: application
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Reject application
const rejectApplication = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid application ID" });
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
            return res.status(404).json({ message: "Application not found" });
        }

        res.status(200).json({
            message: "Application rejected successfully",
            data: application
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export { 
    createApplication as default, 
    getApplicationById, 
    getApplicationsByQuery, 
    acceptApplication, 
    rejectApplication 
}