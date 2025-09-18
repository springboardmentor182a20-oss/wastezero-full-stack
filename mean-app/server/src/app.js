import express from "express";
import userRoutes from "./api/modules/user/user.routes.js";
import cors from "cors";

const app = express(); // Initialize app first

// Middleware
app.use(cors());
app.use(express.json());

// base route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// user routes
app.use("/api/users", userRoutes);

export default app;
