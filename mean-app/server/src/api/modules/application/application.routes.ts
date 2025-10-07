import express from 'express';
import {
  createApplication,
  getApplicationsByVolunteer,
  getApplicationsByOpportunity,
  updateApplicationStatus,
  getApplicationById
} from './application.controller';
import { authenticateToken, requireRole } from '../../middlewares/auth.middleware';

const router = express.Router();

// POST /api/applications - Create new application (volunteer only)
router.post('/', authenticateToken, requireRole(['volunteer']), createApplication);

// GET /api/applications/volunteer/:id - Get applications by volunteer
router.get('/volunteer/:id', authenticateToken, getApplicationsByVolunteer);

// GET /api/applications/opportunity/:id - Get applications by opportunity (NGO only)
router.get('/opportunity/:id', authenticateToken, requireRole(['ngo']), getApplicationsByOpportunity);

// PUT /api/applications/:id/status - Update application status (NGO only)
router.put('/:id/status', authenticateToken, requireRole(['ngo']), updateApplicationStatus);

// GET /api/applications/:id - Get application by ID
router.get('/:id', authenticateToken, getApplicationById);

export default router;