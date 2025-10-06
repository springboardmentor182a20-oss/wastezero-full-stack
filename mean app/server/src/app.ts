import express from "express";
import dashboardRoutes from "./api/modules/dashboard/dashboard.routes";

const app = express();

app.use(express.json());

// Register dashboard routes
app.use("/api/dashboard", dashboardRoutes);
// Register opportunities routes
app.use("/api/opportunities",);

export default app;
