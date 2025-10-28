// server/src/models/Volunteer.js

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const volunteerSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true, minlength: 8 },
    role: { type: String, enum: ["volunteer"], default: "volunteer" },
    isEmailVerified: { type: Boolean, default: false },
    emailVerification: {
      code: { type: String },
      expiresAt: { type: Date },
    },
    captchaVerified: { type: Boolean, default: false },
    acceptedTerms: { type: Boolean, required: true },

    // Profile information
    profile: {
      profilePictureUrl: { type: String, default: "" },
      phone: { type: String, default: "" },
      location: { type: String, default: "" },
      skills: { type: [String], default: [] },
      interests: { type: [String], default: [] },
      dateOfBirth: { type: Date, default: null },
      bio: { type: String, default: "" },
      experience: { type: String, default: "" }, // <-- Field from your target schema
    },

    // --- Preferences ---
    preferences: {
      availability: {
        type: String,
        enum: ["Weekdays Only", "Weekends Only", "Evenings Only", "Flexible"],
        default: "Flexible",
      },
      preferredCommitmentLevel: {
        type: String,
        enum: [
          "Light (1-5 hours/week)",
          "Moderate (5-10 hours/week)",
          "Heavy (10+ hours/week)",
        ],
        default: "Moderate (5-10 hours/week)",
      },
      maximumTravelDistance: {
        type: String,
        enum: [
          "Within 5 miles",
          "Within 10 miles",
          "Within 25 miles",
          "Within 50 miles",
          "Any distance",
        ],
        default: "Within 10 miles",
      },
    },

    // --- Settings ---
    settings: {
      appearance: {
        darkMode: { type: Boolean, default: false },
        compactMode: { type: Boolean, default: false },
        displaySize: {
          type: String,
          enum: ["small", "medium", "large"],
          default: "medium",
        },
      },
      notifications: {
        channels: {
          email: { type: Boolean, default: true },
          push: { type: Boolean, default: true },
          sms: { type: Boolean, default: false },
        },
        preferences: {
          applicationUpdates: { type: Boolean, default: true },
          newOpportunities: { type: Boolean, default: true },
          weeklyDigest: { type: Boolean, default: false },
        },
      },
      privacy: {
        profileVisibility: {
          type: String,
          enum: ["public", "organizations", "private"],
          default: "public",
        },
        showEmail: { type: Boolean, default: false },
        showPhone: { type: Boolean, default: false },
        allowMessages: { type: Boolean, default: true },
      },
      language: {
        language: { type: String, default: "en" },
        timezone: { type: String, default: "UTC" },
        dateFormat: { type: String, default: "MM/DD/YYYY" },
      },
    },

    // --- UPDATED: Track saved opportunities ---
    // This now matches your target output schema (array of objects)
    savedOpportunities: [
      {
        opportunityId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Opportunity",
        },
        savedAt: { type: Date, default: Date.now },
        _id: false // Don't add a separate _id to this subdocument
      },
    ],

    // --- REMOVED: appliedOpportunities ---
    // This field is redundant. Your Application.js model correctly
    // manages applications in a separate collection.
  },
  {
    collection: "volunteers",
    timestamps: true,
  }
);

/* Hash password before saving */
volunteerSchema.pre("save", async function (next) {
  if (!this.isModified("passwordHash")) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
  } catch (err) {
    next(err);
  }
});

/* Compare password during login */
volunteerSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

const Volunteer = mongoose.model("Volunteer", volunteerSchema);
export default Volunteer;