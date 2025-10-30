// server/src/routes/auth.routes.js

import express from "express";
// --- ✅ FIX: ADDED MISSING IMPORTS ---
import Volunteer from "../models/Volunteer.js";
import Ngo from "../models/Ngo.js";
// --- ✅ END FIX ---
import {
  signupVolunteer,
  signupNgo,
  login,
  verifyCode,
  resendCode,
  getVolunteerProfile,
  getSavedOpportunityIds,
  saveOpportunity,
  unsaveOpportunity,
  getVolunteerSettings,
  updateVolunteerSettings,
  changePassword,
  deleteAccount,
  forgotPassword, resetPassword,
} from "../controllers/auth.controller.js";
import verifyCaptcha from "../middlewares/verifyCaptcha.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
const router = express.Router();

/* ---------- Auth Routes ---------- */
router.post("/signup-volunteer", signupVolunteer);
router.post("/signup-ngo", signupNgo);
router.post("/login", verifyCaptcha, login);
router.post("/verify-code", verifyCode);
router.post("/resend-code", resendCode);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

/* ---------- Get current volunteer profile ---------- */
router.get("/profile", authMiddleware, getVolunteerProfile);

/* ---------- Get current user details ---------- */
router.get("/me", authMiddleware, async (req, res) => {
  try {
    if (!req.user) return res.status(404).json({ message: "User not found" });

    // Find the full user document to get correct name fields
    let userDoc;
    let responseData;

    if (req.user.role === "ngo") {
      userDoc = await Ngo.findById(req.user.id).select("ngoName email");
      responseData = {
        id: userDoc._id,
        role: "ngo",
        name: userDoc.ngoName,
        email: userDoc.email,
      };
    } else {
      userDoc = await Volunteer.findById(req.user.id).select(
        "firstName lastName email username"
      );
      responseData = {
        id: userDoc._id,
        role: "volunteer",
        firstName: userDoc.firstName,
        lastName: userDoc.lastName,
        name: `${userDoc.firstName} ${userDoc.lastName}`,
        email: userDoc.email,
        username: userDoc.username,
      };
    }

    if (!userDoc)
      return res.status(4404).json({ message: "User details not found" });

    return res.json(responseData);
  } catch (err) {
    console.error("Fetch user error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

/* ---------- "SAVE FOR LATER" ROUTES --- */
router.get("/saved-ids", authMiddleware, getSavedOpportunityIds);
router.post("/save/:oppId", authMiddleware, saveOpportunity);
router.delete("/save/:oppId", authMiddleware, unsaveOpportunity);

// --- ✅ NEW: SETTINGS, PASSWORD, AND ACCOUNT ROUTES ---

// Get/Update Volunteer Settings
router
  .route("/settings")
  .get(authMiddleware, getVolunteerSettings)
  .put(authMiddleware, updateVolunteerSettings);

// Change Password (for any logged-in user)
router.post("/change-password", authMiddleware, changePassword);

// Delete Account (for any logged-in user)
router.delete("/delete-account", authMiddleware, deleteAccount);

// --- ✅ END NEW ROUTES ---

export default router;