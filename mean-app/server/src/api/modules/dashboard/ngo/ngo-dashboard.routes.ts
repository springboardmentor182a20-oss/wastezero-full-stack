import express from 'express';
import { getNGODashboard } from './ngo-dashboard.controller';
import { authenticateToken } from '../../../middlewares/auth.middleware';

const router = express.Router();

/**
 * @swagger
 * /api/dashboard/ngo/{ngoId}:
 *   get:
 *     summary: Get NGO dashboard data
 *     description: Retrieve comprehensive dashboard data for an NGO including organization info, menu items, overview statistics, recent applications, and quick actions
 *     tags: [Dashboard-NGO]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ngoId
 *         required: true
 *         schema:
 *           type: string
 *         description: The NGO user ID
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: NGO dashboard data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 organizationInfo:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439011"
 *                     name:
 *                       type: string
 *                       example: "Green Earth Foundation"
 *                     logo:
 *                       type: string
 *                       example: "https://example.com/logo.png"
 *                     verified:
 *                       type: boolean
 *                       example: true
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
 *                         example: "/ngo/dashboard"
 *                       active:
 *                         type: boolean
 *                         example: true
 *                 overview:
 *                   type: object
 *                   properties:
 *                     totalOpportunities:
 *                       type: number
 *                       example: 12
 *                     activeOpportunities:
 *                       type: number
 *                       example: 8
 *                     totalApplications:
 *                       type: number
 *                       example: 45
 *                     pendingApplications:
 *                       type: number
 *                       example: 15
 *                     approvedApplications:
 *                       type: number
 *                       example: 25
 *                     rejectedApplications:
 *                       type: number
 *                       example: 5
 *                 recentApplications:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: "507f191e810c19729de860ea"
 *                       volunteerName:
 *                         type: string
 *                         example: "John Doe"
 *                       opportunityTitle:
 *                         type: string
 *                         example: "Beach Cleanup Drive"
 *                       status:
 *                         type: string
 *                         enum: [pending, approved, rejected]
 *                         example: "pending"
 *                       appliedDate:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-01-15T10:30:00Z"
 *                 quickActions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       label:
 *                         type: string
 *                         example: "Create New Opportunity"
 *                       icon:
 *                         type: string
 *                         example: "add_circle"
 *                       route:
 *                         type: string
 *                         example: "/ngo/opportunities/create"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - User is not an NGO
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: NGO not found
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
router.get('/:ngoId', authenticateToken, getNGODashboard);

export default router;