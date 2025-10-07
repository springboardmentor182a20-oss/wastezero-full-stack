"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.rejectApplication = exports.acceptApplication = exports.getApplicationsByQuery = exports.getApplicationById = exports.createApplication = void 0;
const applicationService = __importStar(require("./application.service"));
const createApplication = async (req, res) => {
    try {
        const userID = req.user;
        const { content, skills } = req.body;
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
    }
    catch (error) {
        console.error("Error creating application:", error);
        if (error.message === "User not found") {
            return res.status(404).json({ message: "User not found! Please register first." });
        }
        res.status(500).json({ message: "Internal Server Error" });
    }
};
exports.createApplication = createApplication;
// Get application by ID
const getApplicationById = async (req, res) => {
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
    }
    catch (error) {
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
exports.getApplicationById = getApplicationById;
const getApplicationsByQuery = async (req, res) => {
    try {
        const { page = '1', limit = '10', viewed, accepted, userId, skills } = req.query;
        const pageNumber = parseInt(page);
        const limitNumber = parseInt(limit);
        if (isNaN(pageNumber) || pageNumber < 1) {
            return res.status(400).json({ message: "Page must be a positive number" });
        }
        if (isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
            return res.status(400).json({ message: "Limit must be between 1 and 100" });
        }
        const filters = {
            viewed: viewed !== undefined ? viewed === 'true' : undefined,
            accepted: accepted !== undefined ? accepted === 'true' : undefined,
            userId: userId,
            skills: skills
        };
        const result = await applicationService.getApplicationsByQuery(filters, pageNumber, limitNumber);
        res.status(200).json({
            message: "Applications retrieved successfully",
            data: result.applications,
            pagination: result.pagination
        });
    }
    catch (error) {
        console.error("Error getting applications by query:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
exports.getApplicationsByQuery = getApplicationsByQuery;
// Accept application
const acceptApplication = async (req, res) => {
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
    }
    catch (error) {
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
exports.acceptApplication = acceptApplication;
// Reject application
const rejectApplication = async (req, res) => {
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
    }
    catch (error) {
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
exports.rejectApplication = rejectApplication;
