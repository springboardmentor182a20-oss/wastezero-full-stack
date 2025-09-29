// ===== Load environment variables FIRST =====
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import bcrypt from 'bcryptjs'; // For password hashing

// ===== App setup =====
const app = express();
const PORT = process.env.PORT || 3000;

// ===== MongoDB Connection =====
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) throw new Error("MONGO_URI not set in .env");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
  }
};
connectDB();

// ===== Import Volunteer and NGO models =====
import User from './models/User';
import Volunteer from './models/Volunteer';
import NGO from './models/NGO';

// ===== Middleware (move to top, before all routes) =====
app.use(helmet());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: { success: false, message: 'Too many requests, try later' },
  })
);
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ---- Register Volunteer Profile ----
app.post('/api/auth/register/volunteer', async (req, res) => {
  try {
    // Get user from token or email (for demo, use email from body)
    const { email, fullName, age, phoneNumber, location, interestArea } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ success: false, message: 'User not found' });
    // Prevent duplicate volunteer profile
    const existing = await Volunteer.findOne({ userId: user._id });
    if (existing) return res.status(400).json({ success: false, message: 'Volunteer profile already exists' });
    const volunteer = await Volunteer.create({
      userId: user._id,
      fullName,
      age,
      phoneNumber,
      location,
      interestArea
    });
    return res.json({ success: true, message: 'Volunteer profile saved', data: { volunteer } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error', error: err instanceof Error ? err.message : err });
  }
});

// ---- Register NGO Profile ----
app.post('/api/auth/register/ngo', async (req, res) => {
  try {
    const { email, organisationName, location, description, contactPersonName, phoneNumber, website } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ success: false, message: 'User not found' });
    // Prevent duplicate NGO profile
    const existing = await NGO.findOne({ userId: user._id });
    if (existing) return res.status(400).json({ success: false, message: 'NGO profile already exists' });
    const ngo = await NGO.create({
      userId: user._id,
      organisationName,
      location,
      description,
      contactPersonName,
      phoneNumber,
      website
    });
    return res.json({ success: true, message: 'NGO profile saved', data: { ngo } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error', error: err instanceof Error ? err.message : err });
  }
});

// ===== Middleware =====
app.use(helmet());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: { success: false, message: 'Too many requests, try later' },
  })
);
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ===== Nodemailer Transporter =====
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: { rejectUnauthorized: false },
});

// Verify transporter
transporter
  .verify()
  .then(() => console.log("✅ Email transporter ready"))
  .catch(err => console.error("❌ Email transporter error:", err));

// ===== Email function =====
async function sendVerificationEmail(to: string, token: string): Promise<void> {
  const url = `${process.env.BACKEND_URL || 'http://localhost:3000'}/api/auth/verify-email?token=${token}`;
  const html = `<p>Click to verify your account: <a href="${url}">${url}</a></p>`;
  try {
    await transporter.sendMail({
      from: `"SmartBridge" <${process.env.EMAIL_USER}>`,
      to,
      subject: "Verify your SmartBridge account",
      html,
      text: `Verify your account: ${url}`,
    });
    console.log("✅ Email sent to:", to);
  } catch (err) {
    console.error("❌ Error sending email:", err);
  }
}

// (Removed local User schema and model definition. Use imported User model.)

// ===== Auth Routes =====

// ---- Register ----
app.post('/api/auth/register', async (req, res) => {
  try {

    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: "Missing fields (email, password, role required)" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const token = crypto.randomBytes(32).toString('hex');


    await User.create({
      email,
      password,
      role,
      emailVerificationToken: token,
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h
    });

    await sendVerificationEmail(email, token);
    return res.json({ success: true, message: "Registration successful! Check your email to verify." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err instanceof Error ? err.message : err,
    });
  }
});

// ---- Email Verification ----
app.get('/api/auth/verify-email', async (req, res) => {
  try {
    const { token } = req.query;
    if (!token || typeof token !== "string") {
      return res.status(400).json({ success: false, message: "Invalid or missing token" });
    }

    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: new Date() }, // check not expired
    });

    if (!user) {
      return res.status(400).json({ success: false, message: "Token invalid or expired" });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:4200'}/login?verified=true`);
  } catch (err) {
    console.error("❌ Email verification error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// ---- Login ----
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password required" });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(400).json({ success: false, message: "User not found" });
    }

    if (!user.isEmailVerified) {
      return res.status(400).json({ success: false, message: "Email not verified" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid password" });
    }

    // Generate JWT token
    const jwt = require('jsonwebtoken');
    const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });

    // Return user object and token
    return res.json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified
        }
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// ---- Complete Profile / Add Details ----
app.post('/api/auth/complete-profile', async (req, res) => {
  try {
    const { userId, username, fullName } = req.body;
    if (!userId || !username || !fullName) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(400).json({ success: false, message: "Username already taken" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({ success: false, message: "User not found" });
    }

  (user as any).username = username;
  (user as any).fullName = fullName;
    await user.save();

    return res.json({ success: true, message: "Profile updated successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// ===== Health check =====
app.get('/health', (req, res) => {
  return res.json({ success: true, message: "Server running", timestamp: new Date().toISOString() });
});

// ===== 404 Handler =====
app.use('*', (req, res) => {
  return res.status(404).json({ success: false, message: "Route not found" });
});

// ===== Start Server =====
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});