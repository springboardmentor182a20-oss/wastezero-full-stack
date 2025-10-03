import { Router } from "express";
import { getVolunteerDashboard, getNgoDashboard } from "./dashboard.controller";
import authMiddleware from "../../middlewares/auth"; // ensures req.user is set

const router = Router();

// role-based dashboards
router.get("/volunteer", authMiddleware, getVolunteerDashboard);
router.get("/ngo", authMiddleware, getNgoDashboard);

export default router;
