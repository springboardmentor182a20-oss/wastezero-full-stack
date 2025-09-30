// ===== Load environment variables FIRST =====
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import crypto from 'crypto';
import bcrypt from 'bcryptjs'; // For password hashing

// ===== App setup =====
const app = express();
const PORT = process.env.PORT || 3001;

// ===== MongoDB Connection =====
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) throw new Error("MONGO_URI not set in .env");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");

    // Drop unique index on username if it exists
    const db = mongoose.connection.db;
    if (db) {
      db.collection('users').indexes().then(indexes => {
        const usernameIndex = indexes.find(idx => idx.key && idx.key.username === 1 && idx.unique);
        if (usernameIndex && usernameIndex.name) {
          db.collection('users').dropIndex(usernameIndex.name)
            .then(() => console.log('✅ Dropped unique index on username'))
            .catch(err => console.error('❌ Error dropping username index:', err));
        }
      }).catch(err => console.error('❌ Error fetching indexes:', err));
    }
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
  }
};
connectDB();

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

// ===== Mongoose User Schema =====
interface IUser extends mongoose.Document {
  email: string;
  password: string;
  role: 'ngo' | 'volunteer';
  username?: string;
  fullName?: string;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new mongoose.Schema<IUser>(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['ngo', 'volunteer'], required: true },
    username: { type: String, unique: true, sparse: true },
    fullName: String,
  // ...existing code...
  },
  { timestamps: true }
);

// Password hashing and comparison
userSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword: string) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.models.User || mongoose.model<IUser>('User', userSchema);

// ===== Auth Routes =====

// ---- Register ----
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    await User.create({
      email,
      password,
      role
    });
    return res.json({ success: true, message: "Registration successful! You can now login." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err instanceof Error ? err.message : err,
    });
  }
});

// Email verification route removed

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

    // ...existing code...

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
          // ...existing code...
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

    user.username = username;
    user.fullName = fullName;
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
