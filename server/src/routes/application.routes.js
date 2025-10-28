// server/src/routes/application.routes.js

import express from 'express';
import {
  getNgoApplications,
  updateApplicationStatus,
  getVolunteerApplications,
  getVolunteerApplicationIds,
  withdrawApplication,
  updateApplicationDetails,
  scheduleInterview,
  markProjectComplete ,
  getNgoDashboardStats// ✅ IMPORT NEW CONTROLLER
} from '../controllers/volunteerApplication.controller.js';
import {authMiddleware} from '../middlewares/authMiddleware.js';

const router = express.Router();

// All routes here are protected and require an authenticated user
router.use(authMiddleware);

// --- NGO Routes ---
router.get('/ngo/stats', getNgoDashboardStats); // ✅ ADD NEW ROUTE
router.get('/ngo', getNgoApplications);
router.patch('/:appId/status', updateApplicationStatus);
router.patch('/:appId/details', updateApplicationDetails);
router.patch('/:appId/interview', scheduleInterview);

// --- Volunteer Routes ---
router.get('/volunteer', getVolunteerApplications);
router.get('/volunteer/ids', getVolunteerApplicationIds);
router.patch('/volunteer/:appId/complete', markProjectComplete); // ✅ ADD NEW ROUTE

// This MUST be last, or it will treat 'volunteer' as an :appId
router.delete('/:appId', withdrawApplication);

export default router;