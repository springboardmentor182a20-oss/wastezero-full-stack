import { Request, Response } from "express";
import * as applicationService from "./application.service";

interface AuthenticatedRequest extends Request {
    user?: string | any;
}

interface CreateApplicationRequest {
    content: string;
    skills?: string[];
}

interface QueryFilters {
    page?: string;
    limit?: string;
    viewed?: string;
    accepted?: string;
    userId?: string;
    skills?: string | string[];
}

export const createApplication = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userID = req.user;
        const { content, skills }: CreateApplicationRequest = req.body;

        
        if (!content || content.trim() === '') {
            return res.status(400).json({ message: "Content is required and cannot be empty!" });
        }

        if (!userID) {
            return res.status(401).json({ message: "User authentication required!" });
        }

        const application = await applicationService.createApplication(userID, content, skills);
        
        res.status(201).json({ 
            message: "Successfully Sent Application",
            data: application
        });
    } catch (error: any) {
        console.error("Error creating application:", error);
        if (error.message === "User not found") {
            return res.status(404).json({ message: "User not found! Please register first." });
        }
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Get application by ID
export const getApplicationById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ message: "Application ID is required" });
        }

        const application = await applicationService.getApplicationById(id);
        
        res.status(200).json({ 
            message: "Application retrieved successfully", 
            data: application 
        });
    } catch (error: any) {
        console.error("Error getting application by ID:", error);
        if (error.message === "Invalid application ID") {
            return res.status(400).json({ message: "Invalid application ID format" });
        }
        if (error.message === "Application not found") {
            return res.status(404).json({ message: "Application not found" });
        }
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const getApplicationsByQuery = async (req: Request, res: Response) => {
    try {
        const { 
            page = '1', 
            limit = '10', 
            viewed, 
            accepted, 
            userId, 
            skills 
        }: QueryFilters = req.query;

        
        const pageNumber = parseInt(page as string);
        const limitNumber = parseInt(limit as string);

        if (isNaN(pageNumber) || pageNumber < 1) {
            return res.status(400).json({ message: "Page must be a positive number" });
        }

        if (isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
            return res.status(400).json({ message: "Limit must be between 1 and 100" });
        }

        const filters = {
            viewed: viewed !== undefined ? viewed === 'true' : undefined,
            accepted: accepted !== undefined ? accepted === 'true' : undefined,
            userId: userId as string,
            skills: skills
        };

        const result = await applicationService.getApplicationsByQuery(filters, pageNumber, limitNumber);

        res.status(200).json({
            message: "Applications retrieved successfully",
            data: result.applications,
            pagination: result.pagination
        });
    } catch (error: any) {
        console.error("Error getting applications by query:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Accept application
export const acceptApplication = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ message: "Application ID is required" });
        }

        const application = await applicationService.acceptApplication(id);

        res.status(200).json({
            message: "Application accepted successfully",
            data: application
        });
    } catch (error: any) {
        console.error("Error accepting application:", error);
        if (error.message === "Invalid application ID") {
            return res.status(400).json({ message: "Invalid application ID format" });
        }
        if (error.message === "Application not found") {
            return res.status(404).json({ message: "Application not found" });
        }
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Reject application
export const rejectApplication = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ message: "Application ID is required" });
        }

        const application = await applicationService.rejectApplication(id);

        res.status(200).json({
            message: "Application rejected successfully",
            data: application
        });
    } catch (error: any) {
        console.error("Error rejecting application:", error);
        if (error.message === "Invalid application ID") {
            return res.status(400).json({ message: "Invalid application ID format" });
        }
        if (error.message === "Application not found") {
            return res.status(404).json({ message: "Application not found" });
        }
        res.status(500).json({ message: "Internal Server Error" });
    }
};