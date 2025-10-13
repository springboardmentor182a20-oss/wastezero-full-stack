import express from "express";
import cors from "cors";
import dashboardRoutes from "./api/modules/dashboard/dashboard.routes";

const app = express();

// enable basic CORS for local development
app.use(cors());
app.use(express.json());

// Register dashboard routes
app.use("/api/dashboard", dashboardRoutes);

export default app;
