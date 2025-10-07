import express from 'express';
import { getVolunteerDashboard } from './volunteer-dashboard.controller';
import { authenticateToken } from '../../middlewares/auth.middleware';

const router = express.Router();

/**
 * @route   GET /api/volunteer/dashboard/:volunteerId
 * @desc    Get volunteer dashboard data including volunteer info, menu, opportunities, and find opportunities CTA
 * @access  Private (Volunteer)
 * @param   {string} volunteerId - Volunteer user ID
 * @returns {Object} Dashboard data with volunteerInfo, menu, findOpportunities, and opportunities
 */
router.get('/dashboard/:volunteerId', authenticateToken, getVolunteerDashboard);

export default router;