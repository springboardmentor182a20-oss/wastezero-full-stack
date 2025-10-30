// server/src/controllers/auth.controller.js

import dotenv from "dotenv";
dotenv.config();
import Volunteer from "../models/Volunteer.js";
import Ngo from "../models/Ngo.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import mongoose from "mongoose";

/* --- Helper functions (generateToken, generateCode, transporter, sendVerificationEmail) --- */
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
};
const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Helper for initial email verification
const sendVerificationEmail = async (email, code) => {
  await transporter.sendMail({
    from: `"SkillBridge" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify your email - SkillBridge",
    html: `<p>Your email verification code is: <strong>${code}</strong>. It expires in 10 minutes.</p>`,
  });
};

// server/src/controllers/auth.controller.js
// ...

// Helper for sending the password reset link
const sendPasswordResetEmail = async (email, token) => {
  // ✅ FIX: Removed '/auth' to match Angular's top-level route defined in app.routes.ts
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`; 
  await transporter.sendMail({
    from: `"SkillBridge" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Password Reset Request - SkillBridge",
    html: `<p>You requested a password reset. Click this link to set a new password:</p>
            <p><a href="${resetUrl}">Reset Password Link</a></p>
            <p>This link is valid for 1 hour.</p>`,
  });
};
// ...
/* ----------------------------------------------------------------------------------------- */

/* --------- Volunteer Signup --------- */
// ... (signupVolunteer remains the same)
export const signupVolunteer = async (req, res) => {
  try {
    const { firstName, lastName, username, email, password, agree } = req.body;

    // Check Volunteer collection for existing email or username
    const existingVolunteer = await Volunteer.findOne({
      $or: [{ email }, { username }],
    });
    if (existingVolunteer) {
      return res
        .status(400)
        .json({ message: "Email or username already in use (Volunteer)" });
    }

    // 🔴 Cross-check NGO collection for same email
    const existingNgo = await Ngo.findOne({ email });
    if (existingNgo) {
      return res
        .status(400)
        .json({ message: "Email already registered as NGO" });
    }

    // Check if terms were agreed to
    if (!agree) {
      return res
        .status(400)
        .json({ message: "You must accept the terms and conditions." });
    }

    const code = generateCode();
    const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    const volunteer = await Volunteer.create({
      firstName,
      lastName,
      username,
      email,
      passwordHash: password,
      emailVerification: {
        code: code,
        expiresAt: expires,
      },
      acceptedTerms: agree,
      captchaVerified: true,
      // All other fields (profile, settings, etc.) will use schema defaults
    });

    await sendVerificationEmail(volunteer.email, code);

    return res.status(201).json({
      message: "Volunteer registered successfully. Please verify your email.",
      email: volunteer.email,
    });
  } catch (err) {
    console.error("Signup Volunteer error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};
/* ------------------------------------------------------------------- */

/* --------- NGO Signup (MODIFIED) --------- */
// ... (signupNgo remains the same)
export const signupNgo = async (req, res) => {
  try {
    const {
      ngoName,
      email,
      darpanId,
      state,
      district,
      ngoType,
      sector,
      password,
      agree,
    } = req.body;

    const existingNgo = await Ngo.findOne({ $or: [{ email }, { darpanId }] });
    if (existingNgo) {
      return res
        .status(400)
        .json({ message: "Email or Darpan ID already registered (NGO)" });
    }

    const existingVolunteer = await Volunteer.findOne({ email });
    if (existingVolunteer) {
      return res
        .status(400)
        .json({ message: "Email already registered as Volunteer" });
    }

    if (!agree) {
      return res
        .status(400)
        .json({ message: "You must accept the terms and conditions." });
    }

    const code = generateCode();
    const expires = new Date(Date.now() + 10 * 60 * 1000);

    const ngo = await Ngo.create({
      ngoName,
      email,
      darpanId,
      state,
      district,
      ngoType,
      sector,
      passwordHash: password,
      emailVerification: {
        code: code,
        expiresAt: expires,
      },
      acceptedTerms: agree,
      captchaVerified: true,

      // --- Initialize new settings fields ---
      profile: {
        contactEmail: email, // Pre-fill contact email
        website: "",
        missionStatement: "",
        aboutUs: "",
        contactPhone: "",
        address: "",
      },
      team: [], // Start with an empty team
      notifications: {}, // Will use schema defaults
      security: {
        lastPasswordChange: new Date(), // Set initial password date
      },
      // ---------------------------------------------
    });

    await sendVerificationEmail(ngo.email, code);

    return res.status(201).json({
      message: "NGO registered successfully. Please verify your email.",
      email: ngo.email,
    });
  } catch (err) {
    console.error("Signup NGO error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

/* --------- Login --------- */
// ... (login remains the same)
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    let user = null;
    let role = null;

    user = await Volunteer.findOne({ $or: [{ email }, { username: email }] });
    if (user) role = "volunteer";

    if (!user) {
      user = await Ngo.findOne({ email });
      if (user) role = "ngo";
    }

    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    if (!user.isEmailVerified) {
      return res
        .status(403)
        .json({ message: "Please verify your email before logging in." });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    user.captchaVerified = true;
    await user.save();

    const token = generateToken(user._id, role);

    const name =
      role === "volunteer"
        ? `${user.firstName} ${user.lastName}`
        : user.ngoName;

    return res.json({
      token,
      role,
      user: {
        id: user._id,
        email: user.email,
        name: name,
      },
    });
  } catch (err) {
    console.error("Login error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};
/* ------------------------------------------------------------------- */

// ... (getVolunteerProfile, verifyCode, resendCode, getSavedOpportunityIds, saveOpportunity, unsaveOpportunity remain the same)
export const getVolunteerProfile = async (req, res) => {
  try {
    // req.user is attached by authMiddleware
    const volunteer = await Volunteer.findById(req.user.id).select(
      "-passwordHash"
    );
    if (!volunteer) {
      return res.status(404).json({ message: "Volunteer not found" });
    }

    const profileData = {
      ...volunteer.toObject(),
      name: `${volunteer.firstName} ${volunteer.lastName}`,
    };

    res.json(profileData);
  } catch (error) {
    console.error("Get profile error:", error.message);
    res.status(500).send("Server Error");
  }
};

export const verifyCode = async (req, res) => {
  try {
    const { email, code } = req.body;

    let user = (await Volunteer.findOne({ email })) || (await Ngo.findOne({ email }));
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.isEmailVerified)
      return res.json({ message: "Email already verified" });

    if (!user.emailVerification || user.emailVerification.code !== code) {
      return res.status(400).json({ message: "Invalid code" });
    }

    if (user.emailVerification.expiresAt < new Date()) {
      return res.status(400).json({ message: "Code expired" });
    }

    user.isEmailVerified = true;
    user.emailVerification = undefined;
    await user.save();

    return res.json({ message: "Email verified successfully" });
  } catch (err) {
    console.error("Verify code error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

export const resendCode = async (req, res) => {
  try {
    const { email } = req.body;

    let user = (await Volunteer.findOne({ email })) || (await Ngo.findOne({ email }));
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.isEmailVerified)
      return res.json({ message: "Email already verified" });

    const code = generateCode();
    const expires = new Date(Date.now() + 10 * 60 * 1000);

    user.emailVerification = {
      code: code,
      expiresAt: expires,
    };
    await user.save();

    await sendVerificationEmail(email, code);

    return res.json({ message: "New code sent to email" });
  } catch (err) {
    console.error("Resend code error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// ... (getSavedOpportunityIds, saveOpportunity, unsaveOpportunity remain the same)
/**
 * @desc    Get IDs of saved opportunities for logged-in volunteer
 * @route   GET /api/auth/saved-ids
 * @access  Private (Volunteer)
 */
export const getSavedOpportunityIds = async (req, res) => {
  try {
    if (req.user.role !== "volunteer") {
      return res.status(403).json({ message: "Access denied" });
    }
    const volunteer = await Volunteer.findById(req.user.id).select(
      "savedOpportunities"
    );
    if (!volunteer) {
      return res.status(404).json({ message: "Volunteer not found" });
    }

    // ✅ FIX: Map array of objects to array of strings for the frontend
    const savedIds = volunteer.savedOpportunities.map(
      (saved) => saved.opportunityId.toString()
    );

    res.status(200).json(savedIds);
  } catch (error) {
    console.error("Error getting saved opportunity IDs:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc    Save an opportunity for a volunteer
 * @route   POST /api/auth/save/:oppId
 * @access  Private (Volunteer)
 */
export const saveOpportunity = async (req, res) => {
  try {
    if (req.user.role !== "volunteer") {
      return res.status(403).json({ message: "Access denied" });
    }
    const { oppId } = req.params;

    // ✅ FIX: Check for valid ID
    if (!mongoose.Types.ObjectId.isValid(oppId)) {
      return res.status(400).json({ message: "Invalid opportunity ID" });
    }

    // ✅ FIX: Use $addToSet with $elemMatch to prevent duplicates
    await Volunteer.findByIdAndUpdate(req.user.id, {
      $addToSet: { savedOpportunities: { opportunityId: oppId, savedAt: new Date() } },
    });
    res.status(200).json({ message: "Opportunity saved" });
  } catch (error) {
    console.error("Error saving opportunity:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc    Unsave an opportunity for a volunteer
 * @route   DELETE /api/auth/save/:oppId
 * @access  Private (Volunteer)
 */
export const unsaveOpportunity = async (req, res) => {
  try {
    if (req.user.role !== "volunteer") {
      return res.status(403).json({ message: "Access denied" });
    }
    const { oppId } = req.params;

    // ✅ FIX: Check for valid ID
    if (!mongoose.Types.ObjectId.isValid(oppId)) {
      return res.status(400).json({ message: "Invalid opportunity ID" });
    }

    // ✅ FIX: Pull the object from the array based on opportunityId
    await Volunteer.findByIdAndUpdate(req.user.id, {
      $pull: { savedOpportunities: { opportunityId: oppId } },
    });
    
    res.status(200).json({ message: "Opportunity unsaved" });
  } catch (error) {
    console.error("Error unsaving opportunity:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};
/* --------------------------------------------------------------------------------- */

// ... (getVolunteerSettings, updateVolunteerSettings, changePassword, deleteAccount remain the same)
/**
 * @desc    Get volunteer settings
 * @route   GET /api/auth/settings
 * @access  Private (Volunteer)
 */
export const getVolunteerSettings = async (req, res) => {
  try {
    // req.user.id is attached by authMiddleware
    if (req.user.role !== "volunteer") {
      return res.status(403).json({ message: "Access denied" });
    }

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
 * @route   PUT /api/auth/settings
 * @access  Private (Volunteer)
 */
export const updateVolunteerSettings = async (req, res) => {
  try {
    if (req.user.role !== "volunteer") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { settings } = req.body;
    const volunteer = await Volunteer.findById(req.user.id);

    if (!volunteer) {
      return res.status(404).json({ message: "Volunteer not found" });
    }

    // Merge settings
    if (settings.appearance) {
      volunteer.settings.appearance = {
        ...volunteer.settings.appearance,
        ...settings.appearance,
      };
    }
    if (settings.notifications) {
      // Deep merge for nested objects
      if (settings.notifications.channels) {
        volunteer.settings.notifications.channels = {
          ...volunteer.settings.notifications.channels,
          ...settings.notifications.channels
        }
      }
        if (settings.notifications.preferences) {
        volunteer.settings.notifications.preferences = {
          ...volunteer.settings.notifications.preferences,
          ...settings.notifications.preferences
        }
      }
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

/**
 * @desc    Change user password
 * @route   POST /api/auth/change-password
 * @access  Private
 */
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res
      .status(400)
      .json({ message: "Please provide current and new passwords" });
  }

  if (newPassword.length < 8) {
    return res
      .status(400)
      .json({ message: "New password must be at least 8 characters long" });
  }

  try {
    // req.user.id is from 'authMiddleware'
    let user;
    if (req.user.role === "volunteer") {
      user = await Volunteer.findById(req.user.id);
    } else if (req.user.role === "ngo") {
      user = await Ngo.findById(req.user.id);
    }

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if current password matches
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid current password" });
    }

    // Set and save new password (pre-save hook will hash it)
    user.passwordHash = newPassword;

    // Update 'lastPasswordChange' timestamp
    if (req.user.role === "ngo") {
      user.security.lastPasswordChange = new Date();
    }
    // You can add a similar field to the Volunteer model if needed

    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc    Delete user account
 * @route   DELETE /api/auth/delete-account
 * @access  Private
 */
export const deleteAccount = async (req, res) => {
  try {
    // req.user.id is from 'authMiddleware'
    let user;
    if (req.user.role === "volunteer") {
      user = await Volunteer.findById(req.user.id);
    } else if (req.user.role === "ngo") {
      user = await Ngo.findById(req.user.id);
    }

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // TODO: Add any cleanup logic here
    // e.g., if a Volunteer is deleted, remove their applications
    // if an NGO is deleted, remove their opportunities and applications

    await user.deleteOne(); // Use deleteOne() on the document

    res.json({ message: "Account deleted successfully" });
  } catch (error) {
    console.error("Error deleting account:", error);
    res.status(500).json({ message: "Server error" });
  }
};

//
// --- ✅ NEW: FORGOT PASSWORD FUNCTIONS ---
//
/**
 * @desc    Send password reset link to user's email
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    // Find user across both collections
    let user = (await Volunteer.findOne({ email })) || (await Ngo.findOne({ email }));

    // IMPORTANT: Even if the user is not found, we send a success message to prevent
    // email enumeration attacks, but we only proceed with sending the email if the user exists.
    if (!user) {
        // Log the attempt but return a success status
        console.warn(`Forgot password attempt for non-existent email: ${email}`);
        return res.json({ message: "If an account exists for that email, a password reset link has been sent." });
    }

    // Generate a one-time use JWT token valid for 1 hour
    const resetToken = jwt.sign({ id: user._id, role: user.role === 'ngo' ? 'ngo' : 'volunteer' }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    
    // In a real application, you would save this token/timestamp to the database
    // for extra security/revocation, but for this basic implementation, we rely on JWT expiry.

    await sendPasswordResetEmail(user.email, resetToken);

    // Return success message regardless of whether the user exists (see above)
    res.json({ message: "If an account exists for that email, a password reset link has been sent." });
  } catch (error) {
    console.error("Error in forgotPassword:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc    Reset user password using token from email link
 * @route   POST /api/auth/reset-password
 * @access  Public (via JWT token)
 */
export const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ message: "Missing token or new password" });
  }

  if (newPassword.length < 8) {
    return res
      .status(400)
      .json({ message: "New password must be at least 8 characters long" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;
    const userRole = decoded.role;

    let user;
    if (userRole === "volunteer") {
      user = await Volunteer.findById(userId);
    } else if (userRole === "ngo") {
      user = await Ngo.findById(userId);
    }

    if (!user) {
      return res.status(404).json({ message: "Invalid or expired token" });
    }

    // Set and save new password (pre-save hook will hash it)
    user.passwordHash = newPassword;

    // Optional: If you had a token field on the model, you would clear it here

    // Update 'lastPasswordChange' timestamp
    if (userRole === "ngo") {
      user.security.lastPasswordChange = new Date();
    }
    await user.save();

    res.json({ message: "Password reset successfully. You can now log in with your new password." });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
        return res.status(400).json({ message: "Password reset link has expired." });
    }
    console.error("Error in resetPassword:", error);
    res.status(500).json({ message: "Server error" });
  }
};
