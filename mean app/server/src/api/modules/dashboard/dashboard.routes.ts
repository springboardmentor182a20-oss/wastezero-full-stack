import { Router } from "express";
import { getVolunteerDashboard, getNgoDashboard } from "./dashboard.controller";
import { authenticate } from "../../../middleware/auth"; // ensures req.user is set

const router = Router();

// role-based dashboards
router.get("/volunteer", authenticate, getVolunteerDashboard);
router.get("/ngo", authenticate, getNgoDashboard);

export default router;
