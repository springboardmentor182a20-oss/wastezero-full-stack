import { Router } from 'express';
import { createOpportunity, getOpportunity, listOpportunities, updateOpportunity, deleteOpportunity } from './opportunities.controller';

const router = Router();

router.get('/', listOpportunities);
router.get('/:id', getOpportunity);
router.post('/', createOpportunity);
router.put('/:id', updateOpportunity);
router.delete('/:id', deleteOpportunity);

export default router;