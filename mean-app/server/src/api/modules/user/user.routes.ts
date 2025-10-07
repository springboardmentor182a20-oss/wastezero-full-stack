import express from 'express';
import { registerUser, verifyEmail, loginUser, getUserProfile, updateUserProfile } from './user.controller';

const router = express.Router();

// Registration route
router.post('/register', registerUser);

// Email verification route
router.get('/verify-email', verifyEmail);

// Login route
router.post('/login', loginUser);

// Profile routes
router.get('/:id', getUserProfile);
router.put('/:id', updateUserProfile);

export default router;
