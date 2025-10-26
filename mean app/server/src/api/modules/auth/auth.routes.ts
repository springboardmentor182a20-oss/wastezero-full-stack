import express from 'express';
import { register, login, verifyEmail, getProfile } from './controller';
import { authenticate } from '../../../middleware/auth';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.get('/verify-email', verifyEmail);

// Protected routes
router.get('/profile', authenticate, getProfile);

export default router;
