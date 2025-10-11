"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const applications_model_1 = __importDefault(require("../applications/applications.model"));
const opportunities_model_1 = __importDefault(require("../opportunities/opportunities.model"));
class DashboardService {
    async getDashboardData() {
        // Example: count applications and opportunities
        const applicationsCount = await applications_model_1.default.countDocuments();
        const opportunitiesCount = await opportunities_model_1.default.countDocuments();
        // Example: latest 5 applications
        const latestApplications = await applications_model_1.default.find().sort({ createdAt: -1 }).limit(5);
        // Example: latest 5 opportunities
        const latestOpportunities = await opportunities_model_1.default.find().sort({ createdAt: -1 }).limit(5);
        return {
            applicationsCount,
            opportunitiesCount,
            latestApplications,
            latestOpportunities
        };
    }
}
exports.DashboardService = DashboardService;
