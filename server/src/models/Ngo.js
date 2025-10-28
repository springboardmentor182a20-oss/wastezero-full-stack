// server/src/models/Ngo.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// --- Sub-schema for Team Members ---
const teamMemberSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  role: { type: String, required: true },
  // Status added based on 'active'/'inactive' tag in UI
  status: { type: String, enum: ['active', 'inactive'], default: 'active' } 
}, { _id: true }); // Ensure team members get their own _id

const ngoSchema = new mongoose.Schema(
  {
    // --- Existing Auth & Registration Fields ---
    ngoName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    darpanId: { type: String, required: true, unique: true },
    state: { type: String, required: true },
    district: { type: String, required: true },
    ngoType: { type: String, enum: ["Section 8 Company", "Society", "Trust"], required: true },
    sector: { type: String, required: true },
    passwordHash: { type: String, required: true, minlength: 6 },
    role: { type: String, default: "ngo" },
    isEmailVerified: { type: Boolean, default: false },
    emailVerification: {
      code: { type: String },
      expiresAt: { type: Date },
    },
    captchaVerified: { type: Boolean, default: false },
    acceptedTerms: { type: Boolean, default: false },

    // --- NEW: (i) Organization Profile ---
    profile: {
      website: { type: String, trim: true, default: '' },
      missionStatement: { type: String, trim: true, default: '' },
      aboutUs: { type: String, trim: true, default: '' },
      contactEmail: { type: String, trim: true, default: '' },
      contactPhone: { type: String, trim: true, default: '' },
      address: { type: String, trim: true, default: '' },
      logoUrl: { type: String, default: '' },
      bannerUrl: { type: String, default: '' }
    },

    // --- NEW: (ii) Team Management ---
    team: [teamMemberSchema],

    // --- NEW: (iii) Notifications ---
    notifications: {
      emailNotifications: {
        newVolunteerApplications: { type: Boolean, default: true },
        applicationStatusUpdates: { type: Boolean, default: true },
        newMessagesFromVolunteers: { type: Boolean, default: true },
        opportunitiesFullyStaffed: { type: Boolean, default: false },
        weeklySummaryReports: { type: Boolean, default: true },
        systemMaintenanceUpdates: { type: Boolean, default: true }
      },
      communicationPreferences: {
        dailyEmails: { type: Boolean, default: true },
        smsNotificationsForUrgent: { type: Boolean, default: false }
      }
    },

    // --- NEW: (iv) Security ---
    security: {
      twoFactorAuthEnabled: { type: Boolean, default: false },
      lastPasswordChange: { type: Date, default: Date.now }
    }
  },
  { timestamps: true }
);

// Hash passwordHash before save (unchanged)
ngoSchema.pre("save", async function (next) {
  if (!this.isModified("passwordHash")) return next();
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  next();
});

const Ngo = mongoose.model("Ngo", ngoSchema);
export default Ngo;