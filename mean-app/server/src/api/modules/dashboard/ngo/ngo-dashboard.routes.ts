import express from 'express';
import { getNGODashboard } from './ngo-dashboard.controller';
import { authenticateToken } from '../../../middlewares/auth.middleware';

const router = express.Router();

/**
 * @route   GET /api/dashboard/ngo/:ngoId
 * @desc    Get NGO dashboard data including organization info, menu, overview stats, recent applications, and quick actions
 * @access  Private (NGO)
 * @param   {string} ngoId - NGO user ID
 * @returns {Object} Dashboard data with organizationInfo, menu, overview, recentApplications, quickActions
 */
router.get('/:ngoId', authenticateToken, getNGODashboard);

export default router;