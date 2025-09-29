import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { registerUserService } from './user.service';
import User from './user.model';
import PendingVerification from './pending-verification.model';

export const registerUser = async (req: Request, res: Response) => {
  try {
    const result = await registerUserService(req.body);
    return res.status(201).json(result);
  } catch (err) {
    if (typeof err === 'object' && err !== null && 'status' in err && 'message' in err) {
      const status = (err as any).status;
      const message = (err as any).message;
      return res.status(status).json({ message });
    }
    console.error('Registration error:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// Login controller
export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Check if email is verified
    if (!user.is_verified) {
      return res.status(403).json({ 
        message: 'Please verify your email before logging in. Check your inbox for the verification link.',
        needsVerification: true 
      });
    }

    // Verify password
    const bcrypt = require('bcryptjs');
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Generate JWT token
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { 
        userId: user._id, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET || 'your-default-secret-key',
      { expiresIn: '24h' }
    );

    // Login successful
    return res.status(200).json({ 
      success: true,
      message: 'Login successful',
      token: token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_verified: user.is_verified
      }
    });

  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Server error during login.' });
  }
};


// Email verification endpoint
export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const verificationToken = req.query.token as string;
    if (!verificationToken) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid verification link. No token provided.' 
      });
    }
    
    // Find pending verification by token
    const pendingVerification = await PendingVerification.findOne({ verificationToken });
    if (!pendingVerification) {
      return res.status(400).json({ 
        success: false,
        message: 'Verification link is invalid or expired (5 minute limit).' 
      });
    }
    
    // Check if user with this email already exists
    const existingUser = await User.findOne({ email: pendingVerification.email });
    if (existingUser) {
      // Clean up the pending verification and inform user
      await PendingVerification.deleteOne({ verificationToken });
      return res.status(409).json({ 
        success: false,
        message: 'Account already exists! Please login with your credentials.' 
      });
    }
    
    // Create the actual user account from pending verification data
    const userData = {
      name: pendingVerification.name,
      email: pendingVerification.email,
      password: pendingVerification.password, // Already hashed
      role: pendingVerification.role,
      is_verified: true, // Mark as verified since they just verified
      ...(pendingVerification.location && { location: pendingVerification.location }),
      ...(pendingVerification.bio && { bio: pendingVerification.bio }),
      ...(pendingVerification.skills && { skills: pendingVerification.skills }),
      ...(pendingVerification.availability && { availability: pendingVerification.availability }),
      ...(pendingVerification.organizationName && { organizationName: pendingVerification.organizationName }),
      ...(pendingVerification.organizationDescription && { organizationDescription: pendingVerification.organizationDescription }),
      ...(pendingVerification.website && { website: pendingVerification.website })
    };
    
    // Create the user account
    const user = new User(userData);
    await user.save();
    
    // Delete the pending verification record
    await PendingVerification.deleteOne({ verificationToken });
    
    return res.status(200).json({ 
      success: true,
      message: 'Your account has been created and activated! You can now login.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error: any) {
    console.error('Verification error:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Server error during verification. Please try again.' 
    });
  }
};

// GET /api/users/:id - Fetch user profile
export const getUserProfile = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: user
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// PUT /api/users/:id - Update user profile
export const updateUserProfile = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    // Remove fields that shouldn't be updated directly
    delete updates.password;
    delete updates.email;
    delete updates.is_verified;
    delete updates.createdAt;
    delete updates.updatedAt;

    const user = await User.findByIdAndUpdate(
      id, 
      updates, 
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
