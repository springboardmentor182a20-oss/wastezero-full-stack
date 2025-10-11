"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNgoDashboard = exports.getVolunteerDashboard = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const applications_model_1 = __importDefault(require("../applications/applications.model"));
const User_1 = __importDefault(require("../../../models/User"));
// Volunteer Dashboard
const getVolunteerDashboard = async (req, res) => {
    try {
        const userId = req.user?.id || req.userId; // Get user ID from auth middleware
        if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: "Invalid user ID" });
        }
        // Applications counts
        const totalApplied = await applications_model_1.default.countDocuments({ user: userId });
        const acceptedCount = await applications_model_1.default.countDocuments({ user: userId, accepted: true });
        const pendingCount = await applications_model_1.default.countDocuments({ user: userId, accepted: false, viewed: false });
        // Get user info
        const user = await User_1.default.findById(userId);
        const skillScore = 0; // Default score for now
        res.status(200).json({
            message: "Volunteer Dashboard fetched successfully",
            data: {
                applications: {
                    totalApplied,
                    acceptedCount,
                    pendingCount
                },
                skillScore,
                user: {
                    id: user?._id,
                    email: user?.email,
                    username: user?.username,
                    role: user?.role
                }
            }
        });
    }
    catch (err) {
        console.error("Volunteer Dashboard Error:", err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
exports.getVolunteerDashboard = getVolunteerDashboard;
// NGO Dashboard
const getNgoDashboard = async (req, res) => {
    try {
        const ngoId = req.user?.id || req.userId; // NGO logged in
        if (!mongoose_1.default.Types.ObjectId.isValid(ngoId)) {
            return res.status(400).json({ message: "Invalid NGO ID" });
        }
        // Get NGO info
        const ngo = await User_1.default.findById(ngoId);
        // For now, return basic stats since Application model doesn't have ngo field
        const volunteerCount = await User_1.default.countDocuments({ role: 'volunteer' });
        const totalApplications = await applications_model_1.default.countDocuments();
        const acceptedCount = await applications_model_1.default.countDocuments({ accepted: true });
        const pendingCount = await applications_model_1.default.countDocuments({ accepted: false, viewed: false });
        res.status(200).json({
            message: "NGO Dashboard fetched successfully",
            data: {
                volunteers: volunteerCount,
                applications: {
                    totalReceived: totalApplications,
                    acceptedCount,
                    pendingCount
                },
                ngo: {
                    id: ngo?._id,
                    email: ngo?.email,
                    username: ngo?.username,
                    role: ngo?.role
                }
            }
        });
    }
    catch (err) {
        console.error("NGO Dashboard Error:", err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
exports.getNgoDashboard = getNgoDashboard;
