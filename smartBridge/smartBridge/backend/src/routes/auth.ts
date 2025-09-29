import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Volunteer from '../models/Volunteer';
import NGO from '../models/NGO';
import emailService from '../config/email';
import { authenticate, AuthRequest } from '../middleware/auth';
import { validate, registerSchema, loginSchema, volunteerRegistrationSchema, ngoRegistrationSchema, forgotPasswordSchema, resetPasswordSchema } from '../middleware/validation';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';
const JWT_EXPIRES_IN = '7d'; // Token expiration

// Generate JWT
const generateToken = (userId: string) => jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

// -----------------------
// User Registration
// -----------------------
router.post('/register', validate(registerSchema), async (req, res) => {
  try {
    const { email, password, role, username } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Email, password, and role are required' });
    }

    // Prevent duplicate email
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ success: false, message: 'Email already registered' });

    // Handle username
    let finalUsername = username;
    if (!finalUsername) {
      finalUsername = `user${Date.now()}`;
    }

    const existingUsername = await User.findOne({ username: finalUsername });
    if (existingUsername) {
      finalUsername = `user${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    }

    // Create user with verification token
    const verificationToken = uuidv4();
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    const user = new User({
      email,
      password,
      role,
      username: finalUsername,
      emailVerificationToken: verificationToken,
      emailVerificationExpires: verificationExpires
    });

    await user.save();

    // Send verification email
    const emailSent = await emailService.sendVerificationEmail(email, verificationToken);
    if (!emailSent) console.error('Failed to send verification email to:', email);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully. Check your email to verify the account.',
      data: {
        userId: user._id,
        email: user.email,
        username: user.username,
        role: user.role,
        isEmailVerified: user.isEmailVerified
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during registration' });
  }
});

// -----------------------
// Login
// -----------------------
router.post('/login', validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const validPassword = await user.comparePassword(password);
    if (!validPassword) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    if (!user.isEmailVerified) return res.status(401).json({ success: false, message: 'Email not verified' });

    const token = generateToken(String(user._id));

    return res.json({
      success: true,
      message: 'Login successful',
      data: { token, user: { id: user._id, email: user.email, username: user.username, role: user.role, isEmailVerified: user.isEmailVerified } }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during login' });
  }
});

// -----------------------
// Email Verification
// -----------------------
router.get('/verify-email', async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) return res.status(400).json({ success: false, message: 'Verification token is required' });

    const user = await User.findOne({ emailVerificationToken: token, emailVerificationExpires: { $gt: Date.now() } });
    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired token' });

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    console.error('Email verification error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during email verification' });
  }
});

// -----------------------
// Volunteer Registration
// -----------------------
router.post('/register/volunteer', authenticate, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    if (user.role !== 'volunteer') return res.status(400).json({ success: false, message: 'Only volunteers can access this endpoint' });

    const existing = await Volunteer.findOne({ userId: user._id });
    if (existing) return res.status(400).json({ success: false, message: 'Volunteer profile already exists' });

    const { error } = volunteerRegistrationSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details.map(d => d.message).join(', ') });

    const volunteer = new Volunteer({ userId: user._id, ...req.body });
    await volunteer.save();

    return res.status(201).json({ success: true, message: 'Volunteer profile created', data: volunteer });
  } catch (error) {
    console.error('Volunteer registration error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during volunteer registration' });
  }
});

// -----------------------
// NGO Registration
// -----------------------
router.post('/register/ngo', authenticate, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    if (user.role !== 'ngo') return res.status(400).json({ success: false, message: 'Only NGOs can access this endpoint' });

    const existing = await NGO.findOne({ userId: user._id });
    if (existing) return res.status(400).json({ success: false, message: 'NGO profile already exists' });

    const { error } = ngoRegistrationSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details.map(d => d.message).join(', ') });

    const ngo = new NGO({ userId: user._id, ...req.body });
    await ngo.save();

    return res.status(201).json({ success: true, message: 'NGO profile created', data: ngo });
  } catch (error) {
    console.error('NGO registration error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during NGO registration' });
  }
});

// -----------------------
// Forgot Password
// -----------------------
router.post('/forgot-password', validate(forgotPasswordSchema), async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ success: true, message: 'If email exists, password reset link sent' });

    const token = uuidv4();
    user.passwordResetToken = token;
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    await emailService.sendPasswordResetEmail(email, token);
    return res.json({ success: true, message: 'If email exists, password reset link sent' });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during password reset request' });
  }
});

// -----------------------
// Reset Password
// -----------------------
router.post('/reset-password', validate(resetPasswordSchema), async (req, res) => {
  try {
    const { token, password } = req.body;
    const user = await User.findOne({ passwordResetToken: token, passwordResetExpires: { $gt: Date.now() } }).select('+password');
    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired token' });

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during password reset' });
  }
});

// -----------------------
// Get User Profile
// -----------------------
router.get('/profile', authenticate, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    let profile = null;

    if (user.role === 'volunteer') profile = await Volunteer.findOne({ userId: user._id });
    else if (user.role === 'ngo') profile = await NGO.findOne({ userId: user._id });

    return res.json({ success: true, data: { user: { id: user._id, email: user.email, username: user.username, role: user.role, isEmailVerified: user.isEmailVerified }, profile } });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error while fetching profile' });
  }
});

export default router;
