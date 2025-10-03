// routes/opportunity.routes.ts
import { Router } from 'express';
import {
  getOpportunities,
  getOpportunity,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity
} from '../controllers/opportunity.controller';

const router = Router();

router.get('/', getOpportunities);
router.get('/:id', getOpportunity);
router.post('/', createOpportunity);
router.put('/:id', updateOpportunity);
router.delete('/:id', deleteOpportunity);

export default router;
