"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const uuid_1 = require("uuid");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importDefault(require("../models/User"));
const Volunteer_1 = __importDefault(require("../models/Volunteer"));
const NGO_1 = __importDefault(require("../models/NGO"));
const email_1 = __importDefault(require("../config/email"));
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const router = express_1.default.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';
const JWT_EXPIRES_IN = '7d';
const generateToken = (userId) => jsonwebtoken_1.default.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
router.post('/register', (0, validation_1.validate)(validation_1.registerSchema), async (req, res) => {
    try {
        const { email, password, role, username } = req.body;
        if (!email || !password || !role) {
            return res.status(400).json({ success: false, message: 'Email, password, and role are required' });
        }
        const existingUser = await User_1.default.findOne({ email });
        if (existingUser)
            return res.status(400).json({ success: false, message: 'Email already registered' });
        let finalUsername = username;
        if (!finalUsername) {
            finalUsername = `user${Date.now()}`;
        }
        const existingUsername = await User_1.default.findOne({ username: finalUsername });
        if (existingUsername) {
            finalUsername = `user${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        }
        const verificationToken = (0, uuid_1.v4)();
        const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
        const user = new User_1.default({
            email,
            password,
            role,
            username: finalUsername,
            emailVerificationToken: verificationToken,
            emailVerificationExpires: verificationExpires
        });
        await user.save();
        const emailSent = await email_1.default.sendVerificationEmail(email, verificationToken);
        if (!emailSent)
            console.error('Failed to send verification email to:', email);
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
    }
    catch (error) {
        console.error('Registration error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error during registration' });
    }
});
router.post('/login', (0, validation_1.validate)(validation_1.loginSchema), async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User_1.default.findOne({ email }).select('+password');
        if (!user)
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        const validPassword = await user.comparePassword(password);
        if (!validPassword)
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        if (!user.isEmailVerified)
            return res.status(401).json({ success: false, message: 'Email not verified' });
        const token = generateToken(String(user._id));
        return res.json({
            success: true,
            message: 'Login successful',
            data: { token, user: { id: user._id, email: user.email, username: user.username, role: user.role, isEmailVerified: user.isEmailVerified } }
        });
    }
    catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error during login' });
    }
});
router.get('/verify-email', async (req, res) => {
    try {
        const { token } = req.query;
        if (!token)
            return res.status(400).json({ success: false, message: 'Verification token is required' });
        const user = await User_1.default.findOne({ emailVerificationToken: token, emailVerificationExpires: { $gt: Date.now() } });
        if (!user)
            return res.status(400).json({ success: false, message: 'Invalid or expired token' });
        user.isEmailVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpires = undefined;
        await user.save();
        return res.json({ success: true, message: 'Email verified successfully' });
    }
    catch (error) {
        console.error('Email verification error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error during email verification' });
    }
});
router.post('/register/volunteer', auth_1.authenticate, async (req, res) => {
    try {
        const user = req.user;
        if (user.role !== 'volunteer')
            return res.status(400).json({ success: false, message: 'Only volunteers can access this endpoint' });
        const existing = await Volunteer_1.default.findOne({ userId: user._id });
        if (existing)
            return res.status(400).json({ success: false, message: 'Volunteer profile already exists' });
        const { error } = validation_1.volunteerRegistrationSchema.validate(req.body);
        if (error)
            return res.status(400).json({ success: false, message: error.details.map(d => d.message).join(', ') });
        const volunteer = new Volunteer_1.default({ userId: user._id, ...req.body });
        await volunteer.save();
        return res.status(201).json({ success: true, message: 'Volunteer profile created', data: volunteer });
    }
    catch (error) {
        console.error('Volunteer registration error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error during volunteer registration' });
    }
});
router.post('/register/ngo', auth_1.authenticate, async (req, res) => {
    try {
        const user = req.user;
        if (user.role !== 'ngo')
            return res.status(400).json({ success: false, message: 'Only NGOs can access this endpoint' });
        const existing = await NGO_1.default.findOne({ userId: user._id });
        if (existing)
            return res.status(400).json({ success: false, message: 'NGO profile already exists' });
        const { error } = validation_1.ngoRegistrationSchema.validate(req.body);
        if (error)
            return res.status(400).json({ success: false, message: error.details.map(d => d.message).join(', ') });
        const ngo = new NGO_1.default({ userId: user._id, ...req.body });
        await ngo.save();
        return res.status(201).json({ success: true, message: 'NGO profile created', data: ngo });
    }
    catch (error) {
        console.error('NGO registration error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error during NGO registration' });
    }
});
router.post('/forgot-password', (0, validation_1.validate)(validation_1.forgotPasswordSchema), async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User_1.default.findOne({ email });
        if (!user)
            return res.json({ success: true, message: 'If email exists, password reset link sent' });
        const token = (0, uuid_1.v4)();
        user.passwordResetToken = token;
        user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
        await user.save();
        await email_1.default.sendPasswordResetEmail(email, token);
        return res.json({ success: true, message: 'If email exists, password reset link sent' });
    }
    catch (error) {
        console.error('Forgot password error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error during password reset request' });
    }
});
router.post('/reset-password', (0, validation_1.validate)(validation_1.resetPasswordSchema), async (req, res) => {
    try {
        const { token, password } = req.body;
        const user = await User_1.default.findOne({ passwordResetToken: token, passwordResetExpires: { $gt: Date.now() } }).select('+password');
        if (!user)
            return res.status(400).json({ success: false, message: 'Invalid or expired token' });
        user.password = password;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save();
        return res.json({ success: true, message: 'Password reset successfully' });
    }
    catch (error) {
        console.error('Reset password error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error during password reset' });
    }
});
router.get('/profile', auth_1.authenticate, async (req, res) => {
    try {
        const user = req.user;
        let profile = null;
        if (user.role === 'volunteer')
            profile = await Volunteer_1.default.findOne({ userId: user._id });
        else if (user.role === 'ngo')
            profile = await NGO_1.default.findOne({ userId: user._id });
        return res.json({ success: true, data: { user: { id: user._id, email: user.email, username: user.username, role: user.role, isEmailVerified: user.isEmailVerified }, profile } });
    }
    catch (error) {
        console.error('Get profile error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error while fetching profile' });
    }
});
exports.default = router;
//# sourceMappingURL=auth.js.map