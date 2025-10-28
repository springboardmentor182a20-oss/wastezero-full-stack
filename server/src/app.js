// app.js

import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import path from 'path'; // Added
import { fileURLToPath } from 'url'; // Added

// --- Import Routes ---
import authRoutes from './routes/auth.routes.js';
import opportunityRoutes from './routes/opportunity.routes.js';
import applicationRoutes from './routes/application.routes.js';
import ngoRoutes from './routes/ngo.routes.js';
import VolunteerRoutes from './routes/volunteer.routes.js'; 
import messageRoutes from './routes/message.routes.js';  
// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Connect to the database
connectDB();

// --- ES Module Path Setup ---
const __filename = fileURLToPath(import.meta.url); // Added
const __dirname = path.dirname(__filename); // Added

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- NEW: Serve static files from 'server/uploads' ---
// This makes http://localhost:5000/uploads/filename.png accessible
app.use(
  '/uploads',
  express.static(path.join(__dirname, '..', 'uploads'))
); // Added

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/applications', applicationRoutes); // Routes for managing applications
app.use('/api/ngo', ngoRoutes);
app.use('/api/volunteer', VolunteerRoutes);
app.use('/api/messages', messageRoutes);  // Routes for messaging feature

// Simple route for testing the server
app.get('/', (req, res) => {
  res.send('SkillBridge API is running...');
});

export default app;