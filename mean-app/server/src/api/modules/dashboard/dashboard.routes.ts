import express from 'express';
import ngoDashboardRoutes from './ngo/ngo-dashboard.routes';
import volunteerDashboardRoutes from './volunteer/volunteer-dashboard.routes';

const router = express.Router();

/**
 * Dashboard Routes
 * 
 * NGO Dashboard:
 * GET /api/dashboard/ngo/:ngoId - Get NGO dashboard data
 * 
 * Volunteer Dashboard:
 * GET /api/dashboard/volunteer/:volunteerId - Get volunteer dashboard data
 */

// NGO dashboard routes
router.use('/ngo', ngoDashboardRoutes);

// Volunteer dashboard routes  
router.use('/volunteer', volunteerDashboardRoutes);

export default router;