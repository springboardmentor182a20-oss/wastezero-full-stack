// server/src/routes/ngo.routes.js

import express from 'express';
import * as ngoController from '../controllers/ngo.controller.js';
// Make sure this path to authMiddleware is correct
import { authMiddleware, isNgo } from '../middlewares/authMiddleware.js';
// --- NEW: Import the upload middleware ---
import { upload } from '../middlewares/fileUpload.js';

const router = express.Router();

// All routes here are protected and for NGOs only
router.use(authMiddleware, isNgo);

// Get all settings
router.get('/settings', ngoController.getNgoSettings);

// (i) Profile
router.put('/settings/profile', ngoController.updateProfile);

// --- NEW: Add routes for logo/banner uploads ---
router.post(
  '/settings/logo',
  upload.single('logo'), // 'logo' must match the FormData key
  ngoController.uploadLogo
);
router.post(
  '/settings/banner',
  upload.single('banner'), // 'banner' must match the FormData key
  ngoController.uploadBanner
);

// (ii) Team
router.post('/settings/team', ngoController.addTeamMember);
router.put('/settings/team/:memberId', ngoController.updateTeamMember);
router.delete('/settings/team/:memberId', ngoController.removeTeamMember);

// (iii) Notifications
router.put('/settings/notifications', ngoController.updateNotifications);

// (iv) Security
router.put('/settings/password', ngoController.changePassword);
router.put('/settings/2fa', ngoController.updateTwoFactor);
router.delete('/settings/account', ngoController.deleteOrganizationAccount);

// --- (v) Messaging --- ✅ --- NEW ROUTE ADDED ---
router.get(
  '/messaging/volunteers',
  ngoController.getVolunteersForMessaging
  // Note: authMiddleware and isNgo are already applied to all routes by router.use()
);

export default router;