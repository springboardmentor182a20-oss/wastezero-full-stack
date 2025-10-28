// server/src/routes/opportunity.routes.js

import express from 'express';
import { 
  createOpportunity, 
  getOpportunities,
  updateOpportunity,
  deleteOpportunity,
  // ✅ NEW: Import new controllers
  getDeletedOpportunities,
  recoverOpportunity
} from '../controllers/opportunity.controller.js';
import {authMiddleware} from '../middlewares/authMiddleware.js';

// --- ADD THIS IMPORT ---
// Import the 'apply' logic from the new application controller
import { applyToOpportunity } from '../controllers/volunteerApplication.controller.js';

const router = express.Router();

// All routes here are protected and require an authenticated user
router.use(authMiddleware);

// POST /api/opportunities - Create a new opportunity (NGOs)
router.post('/', createOpportunity);

// GET /api/opportunities - Get opportunities (for NGOs or Volunteers based on role)
router.get('/', getOpportunities);

// ✅ NEW: Get soft-deleted opportunities
// This MUST come before the /:id routes
router.get('/deleted', getDeletedOpportunities);

// --- ADD THIS ROUTE ---
// POST /api/opportunities/:oppId/apply - Volunteer applies to an opportunity
router.post('/:oppId/apply', applyToOpportunity);
// --- END OF ADDITION ---

// ✅ NEW: Recover a soft-deleted opportunity
router.patch('/:id/recover', recoverOpportunity);

// PATCH /api/opportunities/:id - Update an existing opportunity (NGOs)
router.patch('/:id', updateOpportunity);

// DELETE /api/opportunities/:id - Delete an opportunity (NGOs)
router.delete('/:id', deleteOpportunity);

export default router;