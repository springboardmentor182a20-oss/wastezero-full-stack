import express, { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User, { IUser } from '../../../models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT token
const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);
};

// Register controller
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, role, username, organizationName,
      organizationDescription,skills,experienceLevel } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
      return;
    }


    // Validate required role-based fields
    if (role === 'ngo') {
      if (!organizationName || !organizationDescription) {
        res.status(400).json({
          success: false,
          message: 'NGO must include organization name and description'
        });
        return;
      }
    }

    if (role === 'volunteer') {
      if (!skills || skills.length === 0 || !experienceLevel) {
        res.status(400).json({
          success: false,
          message: 'Volunteer must include at least one skill and experience level'
        });
        return;
      }
    }

    // Create new user
    const user = new User({
      email,
      password,
      role,
      username: username || email.split('@')[0], // Default username from email
      emailVerificationToken: crypto.randomBytes(32).toString('hex'),
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
            ...(role === 'ngo' && {
        organizationName,
        organizationDescription
      }),
      ...(role === 'volunteer' && {
        skills,
        experienceLevel
      })
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id.toString());

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user._id,
          email: user.email,
          username: user.username,
          role: user.role,
          organizationName: user.organizationName,
          organizationDescription: user.organizationDescription,
          skills: user.skills,
          experienceLevel: user.experienceLevel,
          isEmailVerified: user.isEmailVerified
        },
        token
      }
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Registration failed'
    });
  }
};

// Login controller
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find user and include password for comparison
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
      return;
    }

        // 🔒 1. Check if account is locked
    if (user.lockUntil && user.lockUntil > new Date()) {
      const minutesLeft = Math.ceil(
        (user.lockUntil.getTime() - Date.now()) / 60000
      );
      res.status(403).json({
        success: false,
        message: `🚫 Account locked due to too many failed attempts. Try again in ${minutesLeft} minute(s).`,
      });
      return;
    }

    
    // 🔑 2. Check password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      user.failedLoginAttempts += 1;

      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 10 * 60 * 1000); // lock for 10 minutes
        await user.save();
        res.status(403).json({
          success: false,
          message:
            '🚫 Account locked due to too many failed attempts. Please try again later.',
        });
        return;
      }

      await user.save();
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    // ✅ 3. Reset failed attempts on successful login
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    // Generate token
    const token = generateToken(user._id.toString());

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          email: user.email,
          username: user.username,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        },
        token,
      },
    });

  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Login failed'
    });
  }
};

// Verify email controller
export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token } = req.query;

    if (!token) {
      res.status(400).json({
        success: false,
        message: 'Verification token is required'
      });
      return;
    }

    // Find user with valid token
    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: new Date() }
    });

    if (!user) {
      res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token'
      });
      return;
    }

    // Update user
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error: any) {
    console.error('Email verification error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Email verification failed'
    });
  }
};

// Get current user profile
export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId; // From auth middleware
    
    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }

    // res.status(200).json({
    //   success: true,
    //   data: {
    //     user: {
    //       id: user._id,
    //       email: user.email,
    //       username: user.username,
    //       role: user.role,
    //       isEmailVerified: user.isEmailVerified
    //     }
    //   }
    // });

    res.status(200).json({
  success: true,
  data: {
    user: {
      id: user._id,
      email: user.email,
      username: user.username,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      organizationName: user.organizationName,
      organizationDescription: user.organizationDescription,
      skills: user.skills,
      experienceLevel: user.experienceLevel
    }
  }
});
  } catch (error: any) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get user profile'
    });
  }
};
