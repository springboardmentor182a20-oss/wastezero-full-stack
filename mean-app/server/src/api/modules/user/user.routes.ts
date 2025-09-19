import express from 'express';
import { registerUser, verifyEmail } from './user.controller';

const router = express.Router();

// Registration route
router.post('/register', registerUser);

// Email verification route
router.get('/verify', verifyEmail);

// Login route (controller logic to be implemented)
// import { loginUser } from './user.controller';
// router.post('/login', loginUser);

export default router;
