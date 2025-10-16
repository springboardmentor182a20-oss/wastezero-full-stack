import express from 'express';
import { getVolunteerDashboard } from './volunteer-dashboard.controller';
import { authenticateToken } from '../../../middlewares/auth.middleware';

const router = express.Router();

/**
 * @swagger
 * /api/dashboard/volunteer/{volunteerId}:
 *   get:
 *     summary: Get volunteer dashboard data
 *     description: Retrieve comprehensive dashboard data for a volunteer including profile info, menu items, available opportunities, and find opportunities CTA
 *     tags: [Dashboard-Volunteer]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: volunteerId
 *         required: true
 *         schema:
 *           type: string
 *         description: The volunteer user ID
 *         example: "507f1f77bcf86cd799439012"
 *     responses:
 *       200:
 *         description: Volunteer dashboard data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 volunteerInfo:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439012"
 *                     name:
 *                       type: string
 *                       example: "Jane Smith"
 *                     email:
 *                       type: string
 *                       example: "jane.smith@example.com"
 *                     avatar:
 *                       type: string
 *                       example: "https://example.com/avatar.png"
 *                     skills:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["Teaching", "Environmental Conservation"]
 *                     hoursVolunteered:
 *                       type: number
 *                       example: 120
 *                     opportunitiesCompleted:
 *                       type: number
 *                       example: 8
 *                 menu:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       label:
 *                         type: string
 *                         example: "Dashboard"
 *                       icon:
 *                         type: string
 *                         example: "dashboard"
 *                       route:
 *                         type: string
 *                         example: "/volunteer/dashboard"
 *                       active:
 *                         type: boolean
 *                         example: true
 *                 findOpportunities:
 *                   type: object
 *                   properties:
 *                     title:
 *                       type: string
 *                       example: "Find Your Next Opportunity"
 *                     description:
 *                       type: string
 *                       example: "Discover meaningful volunteer opportunities that match your skills and interests"
 *                     buttonText:
 *                       type: string
 *                       example: "Browse Opportunities"
 *                     buttonRoute:
 *                       type: string
 *                       example: "/volunteer/opportunities"
 *                 opportunities:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: "507f191e810c19729de860eb"
 *                       title:
 *                         type: string
 *                         example: "Community Garden Project"
 *                       ngoName:
 *                         type: string
 *                         example: "Green Earth Foundation"
 *                       location:
 *                         type: string
 *                         example: "Mumbai, Maharashtra"
 *                       category:
 *                         type: string
 *                         example: "Environment"
 *                       duration:
 *                         type: string
 *                         example: "3 months"
 *                       startDate:
 *                         type: string
 *                         format: date
 *                         example: "2024-02-01"
 *                       applicationStatus:
 *                         type: string
 *                         enum: [not_applied, pending, approved, rejected]
 *                         example: "not_applied"
 *                       recommended:
 *                         type: boolean
 *                         example: true
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - User is not a volunteer
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Volunteer not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:volunteerId', authenticateToken, getVolunteerDashboard);

export default router;