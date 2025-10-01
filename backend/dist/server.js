"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const mongoose_1 = __importDefault(require("mongoose"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const crypto_1 = __importDefault(require("crypto"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
const connectDB = async () => {
    try {
        if (!process.env.MONGO_URI)
            throw new Error("MONGO_URI not set in .env");
        await mongoose_1.default.connect(process.env.MONGO_URI);
        console.log("✅ MongoDB Connected");
    }
    catch (error) {
        console.error("❌ MongoDB connection error:", error);
    }
};
connectDB();
const User_1 = __importDefault(require("./models/User"));
const Volunteer_1 = __importDefault(require("./models/Volunteer"));
const NGO_1 = __importDefault(require("./models/NGO"));
app.use((0, helmet_1.default)());
app.use((0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { success: false, message: 'Too many requests, try later' },
}));
app.use((0, cors_1.default)({
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.post('/api/auth/register/volunteer', async (req, res) => {
    try {
        const { email, fullName, age, phoneNumber, location, interestArea } = req.body;
        const user = await User_1.default.findOne({ email });
        if (!user)
            return res.status(400).json({ success: false, message: 'User not found' });
        const existing = await Volunteer_1.default.findOne({ userId: user._id });
        if (existing)
            return res.status(400).json({ success: false, message: 'Volunteer profile already exists' });
        const volunteer = await Volunteer_1.default.create({
            userId: user._id,
            fullName,
            age,
            phoneNumber,
            location,
            interestArea
        });
        return res.json({ success: true, message: 'Volunteer profile saved', data: { volunteer } });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: 'Server error', error: err instanceof Error ? err.message : err });
    }
});
app.post('/api/auth/register/ngo', async (req, res) => {
    try {
        const { email, organisationName, location, description, contactPersonName, phoneNumber, website } = req.body;
        const user = await User_1.default.findOne({ email });
        if (!user)
            return res.status(400).json({ success: false, message: 'User not found' });
        const existing = await NGO_1.default.findOne({ userId: user._id });
        if (existing)
            return res.status(400).json({ success: false, message: 'NGO profile already exists' });
        const ngo = await NGO_1.default.create({
            userId: user._id,
            organisationName,
            location,
            description,
            contactPersonName,
            phoneNumber,
            website
        });
        return res.json({ success: true, message: 'NGO profile saved', data: { ngo } });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: 'Server error', error: err instanceof Error ? err.message : err });
    }
});
app.use((0, helmet_1.default)());
app.use((0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { success: false, message: 'Too many requests, try later' },
}));
app.use((0, cors_1.default)({
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
const transporter = nodemailer_1.default.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
    tls: { rejectUnauthorized: false },
});
transporter
    .verify()
    .then(() => console.log("✅ Email transporter ready"))
    .catch(err => console.error("❌ Email transporter error:", err));
async function sendVerificationEmail(to, token) {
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
    }
    catch (err) {
        console.error("❌ Error sending email:", err);
    }
}
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, role } = req.body;
        if (!email || !password || !role) {
            return res.status(400).json({ success: false, message: "Missing fields (email, password, role required)" });
        }
        const existing = await User_1.default.findOne({ email });
        if (existing) {
            return res.status(400).json({ success: false, message: "User already exists" });
        }
        const token = crypto_1.default.randomBytes(32).toString('hex');
        await User_1.default.create({
            email,
            password,
            role,
            emailVerificationToken: token,
            emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });
        await sendVerificationEmail(email, token);
        return res.json({ success: true, message: "Registration successful! Check your email to verify." });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: err instanceof Error ? err.message : err,
        });
    }
});
app.get('/api/auth/verify-email', async (req, res) => {
    try {
        const { token } = req.query;
        if (!token || typeof token !== "string") {
            return res.status(400).json({ success: false, message: "Invalid or missing token" });
        }
        const user = await User_1.default.findOne({
            emailVerificationToken: token,
            emailVerificationExpires: { $gt: new Date() },
        });
        if (!user) {
            return res.status(400).json({ success: false, message: "Token invalid or expired" });
        }
        user.isEmailVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpires = undefined;
        await user.save();
        return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:4200'}/login?verified=true`);
    }
    catch (err) {
        console.error("❌ Email verification error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
});
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password required" });
        }
        const user = await User_1.default.findOne({ email }).select('+password');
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
        const jwt = require('jsonwebtoken');
        const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';
        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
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
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
});
app.post('/api/auth/complete-profile', async (req, res) => {
    try {
        const { userId, username, fullName } = req.body;
        if (!userId || !username || !fullName) {
            return res.status(400).json({ success: false, message: "Missing fields" });
        }
        const existingUsername = await User_1.default.findOne({ username });
        if (existingUsername) {
            return res.status(400).json({ success: false, message: "Username already taken" });
        }
        const user = await User_1.default.findById(userId);
        if (!user) {
            return res.status(400).json({ success: false, message: "User not found" });
        }
        user.username = username;
        user.fullName = fullName;
        await user.save();
        return res.json({ success: true, message: "Profile updated successfully" });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
});
app.get('/health', (req, res) => {
    return res.json({ success: true, message: "Server running", timestamp: new Date().toISOString() });
});
app.use('*', (req, res) => {
    return res.status(404).json({ success: false, message: "Route not found" });
});
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
//# sourceMappingURL=server.js.map