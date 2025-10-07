"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const controller_1 = require("./controller");
const auth_1 = require("../../../middleware/auth");
const router = express_1.default.Router();
// Public routes
router.post('/register', controller_1.register);
router.post('/login', controller_1.login);
router.get('/verify-email', controller_1.verifyEmail);
// Protected routes
router.get('/profile', auth_1.authenticate, controller_1.getProfile);
exports.default = router;
