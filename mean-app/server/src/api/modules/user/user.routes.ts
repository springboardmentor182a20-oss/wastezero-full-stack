import express from 'express';
import { registerUser, verifyEmail, loginUser } from './user.controller';

const router = express.Router();

// Registration route
router.post('/register', registerUser);

// Email verification route
router.get('/verify-email', verifyEmail);

// Login route
router.post('/login', loginUser);

export default router;
