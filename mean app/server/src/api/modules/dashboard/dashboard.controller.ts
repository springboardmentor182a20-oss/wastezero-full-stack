import { Request, Response } from "express";
import mongoose from "mongoose";
import Application from "../applications/applications.model"; 
import User from "../user/user.model"; 

// Volunteer Dashboard
const getVolunteerDashboard = async (req: Request, res: Response) => {
  try {
    const userId = req.user; // assuming middleware sets this

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    // Applications counts
    const totalApplied = await Application.countDocuments({ user: userId });
    const acceptedCount = await Application.countDocuments({ user: userId, accepted: true });
    const pendingCount = await Application.countDocuments({ user: userId, accepted: false, viewed: false });

    // Skill Score (assume stored in User model)
    const user = await User.findById(userId).select("skillScore");
    const skillScore = user?.skillScore || 0;

    res.status(200).json({
      message: "Volunteer Dashboard fetched successfully",
      data: {
        applications: {
          totalApplied,
          acceptedCount,
          pendingCount
        },
        skillScore
      }
    });
  } catch (err) {
    console.error("Volunteer Dashboard Error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// NGO Dashboard
const getNgoDashboard = async (req: Request, res: Response) => {
  try {
    const ngoId = req.user; // NGO logged in

    if (!mongoose.Types.ObjectId.isValid(ngoId)) {
      return res.status(400).json({ message: "Invalid NGO ID" });
    }

    // Volunteers (all users who applied to NGO projects)
    const volunteerCount = await Application.distinct("user", { ngo: ngoId }).then(users => users.length);

    // Applications stats
    const totalReceived = await Application.countDocuments({ ngo: ngoId });
    const acceptedCount = await Application.countDocuments({ ngo: ngoId, accepted: true });
    const pendingCount = await Application.countDocuments({ ngo: ngoId, accepted: false, viewed: false });

    res.status(200).json({
      message: "NGO Dashboard fetched successfully",
      data: {
        volunteers: volunteerCount,
        applications: {
          totalReceived,
          acceptedCount,
          pendingCount
        }
      }
    });
  } catch (err) {
    console.error("NGO Dashboard Error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export { getVolunteerDashboard, getNgoDashboard };
