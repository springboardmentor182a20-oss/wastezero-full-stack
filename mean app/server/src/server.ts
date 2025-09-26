import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db";

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.get("/test", (req, res) => {
  res.json({ message: "API is working!" });
});

app.listen(5000, () => console.log("Server running on port 5000"));
