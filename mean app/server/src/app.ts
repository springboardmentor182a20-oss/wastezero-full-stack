import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import dashboardRoutes from "./api/modules/dashboard/dashboard.routes";
import authRoutes from "./api/modules/auth/auth.routes";
import messageRoutes from "./api/modules/message/message.routes";
/* opportunityRoutes module not found — using a fallback router below */
import setupSwagger from './docs/swagger';

dotenv.config();

const app = express();


app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));


app.use("/api/auth", authRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/messages", messageRoutes);

// Fallback opportunities router (module missing)
const fallbackOpportunityRouter = express.Router();
fallbackOpportunityRouter.get("/", (req, res) => {
  res.status(501).json({
    success: false,
    message: "Opportunities module not available"
  });
});
app.use("/api/opportunities", fallbackOpportunityRouter);

// Temporarily disable Swagger setup
// setupSwagger(app);

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ 
    message: "Server is running!", 
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development'
  });
});


app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

export default app;
