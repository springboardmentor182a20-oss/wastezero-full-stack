import dotenv from "dotenv";
import connectDB from "./config/db";
import app from "./app";

dotenv.config();

// Connect to MongoDB and then start the app
connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
