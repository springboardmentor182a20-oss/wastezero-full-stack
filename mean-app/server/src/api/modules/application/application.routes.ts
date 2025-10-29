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

/**
 * @swagger
 * /api/applications:
 *   post:
 *     tags: [Applications]
 *     summary: Create a new application
 *     description: Volunteer submits an application to an opportunity
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [opportunity_id]
 *             properties:
 *               opportunity_id:
 *                 type: string
 *                 example: 507f1f77bcf86cd799439011
 *               motivation:
 *                 type: string
 *                 example: I'm passionate about environmental conservation
 *     responses:
 *       201:
 *         description: Application created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Success'
 *       401:
 *         description: Unauthorized (Volunteer only)
 */
router.post('/', authenticateToken, requireRole(['volunteer']), createApplication);

/**
 * @swagger
 * /api/applications/volunteer/{id}:
 *   get:
 *     tags: [Applications]
 *     summary: Get applications by volunteer
 *     description: Retrieve all applications submitted by a volunteer
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Volunteer user ID
 *     responses:
 *       200:
 *         description: List of volunteer applications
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
 *                     $ref: '#/components/schemas/Application'
 */
router.get('/volunteer/:id', authenticateToken, getApplicationsByVolunteer);

/**
 * @swagger
 * /api/applications/opportunity/{id}:
 *   get:
 *     tags: [Applications]
 *     summary: Get applications by opportunity
 *     description: Retrieve all applications for a specific opportunity (NGO only)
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
 *         description: List of applications for the opportunity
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
 *                     $ref: '#/components/schemas/Application'
 */
router.get('/opportunity/:id', authenticateToken, requireRole(['ngo']), getApplicationsByOpportunity);

/**
 * @swagger
 * /api/applications/{id}/status:
 *   put:
 *     tags: [Applications]
 *     summary: Update application status
 *     description: NGO updates application status (accept/reject)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Application ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, accepted, rejected]
 *                 example: accepted
 *     responses:
 *       200:
 *         description: Application status updated
 *       401:
 *         description: Unauthorized (NGO only)
 *       404:
 *         description: Application not found
 */
router.put('/:id/status', authenticateToken, requireRole(['ngo']), updateApplicationStatus);

/**
 * @swagger
 * /api/applications/{id}:
 *   get:
 *     tags: [Applications]
 *     summary: Get application by ID
 *     description: Retrieve a single application by ID
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Application ID
 *     responses:
 *       200:
 *         description: Application details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Application'
 *       404:
 *         description: Application not found
 */
router.get('/:id', authenticateToken, getApplicationById);

export default router;