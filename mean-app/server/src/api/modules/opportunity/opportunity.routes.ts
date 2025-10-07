import { Router } from 'express';
import { 
  createOpportunity, 
  getAllOpportunities, 
  getOpportunityById, 
  updateOpportunity, 
  deleteOpportunity,
  getOpportunitiesByNGO
} from './opportunity.controller';

const router = Router();

// Create new opportunity (NGO only)
router.post('/', createOpportunity);

// Get all opportunities (with optional filters)
router.get('/', getAllOpportunities);

// Get opportunities by NGO
router.get('/ngo/:ngoId', getOpportunitiesByNGO);

// Get single opportunity by ID
router.get('/:id', getOpportunityById);

// Update opportunity (NGO only)
router.put('/:id', updateOpportunity);

// Delete opportunity (NGO only)
router.delete('/:id', deleteOpportunity);

export default router;