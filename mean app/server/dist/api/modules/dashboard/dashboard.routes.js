"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dashboard_controller_1 = require("./dashboard.controller");
const auth_1 = require("../../../middleware/auth"); // ensures req.user is set
const router = (0, express_1.Router)();
// role-based dashboards
router.get("/volunteer", auth_1.authenticate, dashboard_controller_1.getVolunteerDashboard);
router.get("/ngo", auth_1.authenticate, dashboard_controller_1.getNgoDashboard);
exports.default = router;
