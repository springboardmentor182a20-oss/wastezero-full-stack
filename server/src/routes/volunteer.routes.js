// server/src/routes/volunteer.routes.js

import express from "express";
import {
  getVolunteerSettings,
  updateVolunteerSettings,
  getVolunteerProfile, // <-- IMPORTED
  updateVolunteerProfileInfo, // <-- IMPORTED
  updateVolunteerPreferences, // <-- IMPORTED
  getDashboardOverview
} from "../controllers/volunteer.controller.js";
import { authMiddleware } from "../middlewares/authMiddleware.js"; // Authentication middleware
import { upload } from "../middlewares/fileUpload.js"; // <-- IMPORTED

const router = express.Router();

// @route   /api/volunteer/settings
router
  .route("/settings")
  .get(authMiddleware, getVolunteerSettings) // Get settings for logged-in volunteer
  .put(authMiddleware, updateVolunteerSettings); // Update settings for logged-in volunteer

// --- NEW ROUTES ---

// @route   /api/volunteer/profile
router
  .route("/profile")
  .get(authMiddleware, getVolunteerProfile); // Get full profile data

// @route   /api/volunteer/profile/info
router
  .route("/profile/info")
  .put(authMiddleware, upload.single("profilePicture"), updateVolunteerProfileInfo); // Update profile info (with file upload)

// @route   /api/volunteer/profile/preferences
router
  .route("/profile/preferences")
  .put(authMiddleware, updateVolunteerPreferences); // Update preferences

  // @route   /api/volunteer/dashboard/overview
router
  .route("/dashboard/overview")
  .get(authMiddleware, getDashboardOverview); // Get dashboard summary and active projects
export default router;