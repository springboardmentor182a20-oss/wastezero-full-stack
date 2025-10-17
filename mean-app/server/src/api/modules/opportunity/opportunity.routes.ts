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

/**
 * @swagger
 * /api/opportunities:
 *   post:
 *     tags: [Opportunities]
 *     summary: Create a new volunteer opportunity
 *     description: NGO creates a new opportunity (requires authentication)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, status]
 *             properties:
 *               title:
 *                 type: string
 *                 example: Beach Cleanup Drive
 *               description:
 *                 type: string
 *                 example: Join us for a community beach cleanup event
 *               location:
 *                 type: string
 *                 example: Santa Monica Beach
 *               required_skills:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [teamwork, physical fitness]
 *               time_commitment:
 *                 type: string
 *                 example: 4 hours
 *               status:
 *                 type: string
 *                 enum: [open, closed]
 *                 example: open
 *     responses:
 *       201:
 *         description: Opportunity created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Success'
 *       401:
 *         description: Unauthorized
 *   get:
 *     tags: [Opportunities]
 *     summary: Get all volunteer opportunities
 *     description: Retrieve all opportunities with optional filters
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [open, closed]
 *         description: Filter by status
 *       - in: query
 *         name: ngo_id
 *         schema:
 *           type: string
 *         description: Filter by NGO ID
 *     responses:
 *       200:
 *         description: List of opportunities
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Opportunity'
 */
router.post('/', createOpportunity);
router.get('/', getAllOpportunities);

/**
 * @swagger
 * /api/opportunities/ngo/{ngoId}:
 *   get:
 *     tags: [Opportunities]
 *     summary: Get opportunities by NGO
 *     description: Retrieve all opportunities created by a specific NGO
 *     parameters:
 *       - in: path
 *         name: ngoId
 *         required: true
 *         schema:
 *           type: string
 *         description: NGO user ID
 *     responses:
 *       200:
 *         description: List of NGO opportunities
 */
router.get('/ngo/:ngoId', getOpportunitiesByNGO);

/**
 * @swagger
 * /api/opportunities/{id}:
 *   get:
 *     tags: [Opportunities]
 *     summary: Get opportunity by ID
 *     description: Retrieve a single opportunity by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Opportunity ID
 *     responses:
 *       200:
 *         description: Opportunity details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Opportunity'
 *       404:
 *         description: Opportunity not found
 *   put:
 *     tags: [Opportunities]
 *     summary: Update opportunity
 *     description: Update an existing opportunity (NGO only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Opportunity ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [open, closed]
 *     responses:
 *       200:
 *         description: Opportunity updated successfully
 *       404:
 *         description: Opportunity not found
 *   delete:
 *     tags: [Opportunities]
 *     summary: Delete opportunity
 *     description: Delete an opportunity (NGO only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Opportunity ID
 *     responses:
 *       200:
 *         description: Opportunity deleted successfully
 *       404:
 *         description: Opportunity not found
 */

/**
 * @swagger
 * /api/opportunities/ngo/{ngoId}:
 *   get:
 *     tags: [Opportunities]
 *     summary: Get all opportunities by NGO
 *     description: Retrieve all opportunities created by a specific NGO
 *     parameters:
 *       - in: path
 *         name: ngoId
 *         required: true
 *         schema:
 *           type: string
 *         description: NGO user ID
 *     responses:
 *       200:
 *         description: List of NGO opportunities
 */
router.get('/ngo/:ngoId', getOpportunitiesByNGO);

// These routes MUST come after /ngo/:ngoId to avoid route conflicts
router.get('/:id', getOpportunityById);
router.put('/:id', updateOpportunity);
router.delete('/:id', deleteOpportunity);


export default router;