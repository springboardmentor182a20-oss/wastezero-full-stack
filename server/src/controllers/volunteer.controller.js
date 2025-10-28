// server/src/controllers/volunteer.controller.js

import Volunteer from "../models/Volunteer.js";
import mongoose from "mongoose";
import VolunteerApplication from "../models/VolunteerApplication.js";

// ... (Existing controller functions like getVolunteerSettings, updateVolunteerSettings, etc.) ...

// --- NEW CONTROLLER FOR DASHBOARD OVERVIEW ---

/**
 * @desc    Get dashboard summary (counts) and a list of active projects
 * @route   GET /api/volunteer/dashboard/overview
 * @access  Private
 */
export const getDashboardOverview = async (req, res) => {
  try {
    const volunteerId = new mongoose.Types.ObjectId(req.user.id);
    const today = new Date();

    // 1. Get Applications Data
    const applications = await VolunteerApplication.find({
      volunteerId: volunteerId,
    })
      .select(
        "applicationDetails.status applicationDetails.hoursCompleted opportunityId opportunityInfoSnapshot review"
      ) // Ensure opportunityId and review are selected
      .lean();

    // 2. Calculate Summary Metrics and Filter Active Projects
    let totalHoursContributed = 0;
    let applicationsPending = 0;
    let applicationsApproved = 0;
    let activeProjects = 0;

    // Filter and process applications
    const activeProjectList = applications
      .filter((app) => {
        const status = app.applicationDetails?.status; // Add safety check for applicationDetails
        const hoursCompleted = app.review?.hoursCompleted || 0;
        
        // Count applications for summary cards
        if (status === "pending" || status === "submitted") {
          applicationsPending++;
        } else if (status === "approved" || status === "active") {
          applicationsApproved++;
          activeProjects++;
          // Only include fully valid and 'active'/'approved' applications in the detailed list
          return (status === "active" || status === "approved") && app.opportunityId && app.opportunityInfoSnapshot;
        }
        
        // Accumulate total hours from all completed projects (assuming hoursCompleted exists in 'review' or 'applicationDetails')
        totalHoursContributed += hoursCompleted;

        return false; // Exclude non-active/non-approved from the detailed list initially
      })
      .map((app) => {
        // --- ERROR FIX: Check for app.opportunityId before calling toString() ---
        // (This check is now implicitly handled in the filter step above, but we keep it safe)
        if (!app.opportunityId || !app.opportunityInfoSnapshot) {
          console.warn(`Skipping application ${app._id} due to missing Opportunity data.`);
          return null; // Return null if data is missing
        }
        // -----------------------------------------------------------------------

        const hoursGoal = app.opportunityInfoSnapshot.duration
          ? parseInt(app.opportunityInfoSnapshot.duration) || 50
          : 50; // Default to 50 hours goal

        const hoursCompleted = app.review?.hoursCompleted || 0; // Use safety check
        const progress = Math.min((hoursCompleted / hoursGoal) * 100, 100);

        // Placeholder for next session date logic
        let nextSessionDate;
        const title = app.opportunityInfoSnapshot.title || '';

        if (title.includes('Tech for All')) {
          nextSessionDate = new Date('2025-10-15T10:00:00Z');
        } else if (title.includes('Health Awareness Campaign')) {
          nextSessionDate = new Date('2025-10-14T10:00:00Z');
        } else {
          // Fallback to a dynamic date if the project name isn't recognized
          nextSessionDate = new Date(today.getTime() + (7 * 24 * 60 * 60 * 1000)); 
        }

        return {
          opportunityId: app.opportunityId.toString(),
          title: title,
          ngoName: app.opportunityInfoSnapshot.ngoName || 'N/A', // Add safety checks
          ngoType: app.opportunityInfoSnapshot.ngoType || 'General', // Add safety checks
          hoursGoal: hoursGoal,
          hoursCompleted: hoursCompleted,
          progress: Math.round(progress), // Round to nearest whole number
          nextSessionDate: nextSessionDate,
        };
      })
      // Remove any applications that returned null due to missing data
      .filter(project => project !== null)
      // Sort projects (e.g., by progress descending)
      .sort((a, b) => b.progress - a.progress);


    // 3. Construct Final Response
    const response = {
      activeProjects: activeProjectList.length, // Use the actual count of valid projects
      totalHoursContributed: Math.round(totalHoursContributed), 
      applicationsPending: applicationsPending,
      applicationsApproved: applicationsApproved, // This should represent how many applications were accepted/approved
      activeProjectList: activeProjectList,
    };

    res.json(response);
  } catch (error) {
    console.error("Error fetching volunteer dashboard overview:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc    Get volunteer settings
 * @route   GET /api/volunteer/settings
 * @access  Private
 */
export const getVolunteerSettings = async (req, res) => {
  try {
    const volunteer = await Volunteer.findById(req.user.id).select("settings");

    if (!volunteer) {
      return res.status(404).json({ message: "Volunteer not found" });
    }

    res.json(volunteer.settings);
  } catch (error) {
    console.error("Error fetching volunteer settings:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc    Update volunteer settings
 * @route   PUT /api/volunteer/settings
 * @access  Private
 */
export const updateVolunteerSettings = async (req, res) => {
  try {
    const { settings } = req.body;
    const volunteer = await Volunteer.findById(req.user.id);

    if (!volunteer) {
      return res.status(404).json({ message: "Volunteer not found" });
    }

    // Merge new settings into existing ones
    if (settings.appearance) {
      volunteer.settings.appearance = {
        ...volunteer.settings.appearance,
        ...settings.appearance,
      };
    }

    if (settings.notifications) {
      volunteer.settings.notifications = {
        ...volunteer.settings.notifications,
        ...settings.notifications,
      };
    }

    if (settings.privacy) {
      volunteer.settings.privacy = {
        ...volunteer.settings.privacy,
        ...settings.privacy,
      };
    }

    if (settings.language) {
      volunteer.settings.language = {
        ...volunteer.settings.language,
        ...settings.language,
      };
    }

    const updatedVolunteer = await volunteer.save();
    res.json(updatedVolunteer.settings);
  } catch (error) {
    console.error("Error updating volunteer settings:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// --- NEW CONTROLLERS ---

/**
 * @desc    Get full volunteer profile (info, preferences, etc.)
 * @route   GET /api/volunteer/profile
 * @access  Private
 */
export const getVolunteerProfile = async (req, res) => {
  try {
    const volunteer = await Volunteer.findById(req.user.id).select(
      "firstName lastName email profile preferences"
    );

    if (!volunteer) {
      return res.status(404).json({ message: "Volunteer not found" });
    }

    res.json(volunteer);
  } catch (error) {
    console.error("Error fetching volunteer profile:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc    Update volunteer profile info
 * @route   PUT /api/volunteer/profile/info
 * @access  Private
 */
export const updateVolunteerProfileInfo = async (req, res) => {
  try {
    const volunteer = await Volunteer.findById(req.user.id);

    if (!volunteer) {
      return res.status(404).json({ message: "Volunteer not found" });
    }

    const {
      firstName,
      lastName,
      phone,
      location,
      dateOfBirth,
      bio,
      skills, // Expecting a comma-separated string
      interests, // Expecting a comma-separated string
    } = req.body;

    // Update basic info
    volunteer.firstName = firstName || volunteer.firstName;
    volunteer.lastName = lastName || volunteer.lastName;

    // Update profile object
    volunteer.profile.phone = phone || volunteer.profile.phone;
    volunteer.profile.location = location || volunteer.profile.location;
    volunteer.profile.dateOfBirth = dateOfBirth || volunteer.profile.dateOfBirth;
    volunteer.profile.bio = bio || volunteer.profile.bio;

    // Handle skills/interests (convert comma-separated string to array)
    if (skills) {
      volunteer.profile.skills = skills.split(",").map((s) => s.trim());
    }
    if (interests) {
      volunteer.profile.interests = interests.split(",").map((i) => i.trim());
    }

    // Handle file upload
    if (req.file) {
      // Construct URL to serve the file
      // Assumes 'uploads' is served statically as '/uploads'
      volunteer.profile.profilePictureUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    }

    const updatedVolunteer = await volunteer.save();

    res.json({
      firstName: updatedVolunteer.firstName,
      lastName: updatedVolunteer.lastName,
      email: updatedVolunteer.email,
      profile: updatedVolunteer.profile,
      preferences: updatedVolunteer.preferences,
    });
  } catch (error) {
    console.error("Error updating volunteer profile info:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc    Update volunteer preferences
 * @route   PUT /api/volunteer/profile/preferences
 * @access  Private
 */
export const updateVolunteerPreferences = async (req, res) => {
  try {
    const volunteer = await Volunteer.findById(req.user.id);

    if (!volunteer) {
      return res.status(404).json({ message: "Volunteer not found" });
    }

    const {
      availability,
      preferredCommitmentLevel,
      maximumTravelDistance,
    } = req.body;

    volunteer.preferences = {
      availability: availability || volunteer.preferences.availability,
      preferredCommitmentLevel:
        preferredCommitmentLevel ||
        volunteer.preferences.preferredCommitmentLevel,
      maximumTravelDistance:
        maximumTravelDistance || volunteer.preferences.maximumTravelDistance,
    };

    const updatedVolunteer = await volunteer.save();
    res.json(updatedVolunteer.preferences);
  } catch (error) {
    console.error("Error updating volunteer preferences:", error);
    res.status(500).json({ message: "Server error" });
  }
};