const express = require('express');
const cors = require('cors');
// const userRoutes = require('./api/modules/user/user.routes');

const app = express(); // Initialize app first

// Middleware
app.use(cors());
app.use(express.json());

// base route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// user routes
// app.use("/api/users", userRoutes);

module.exports = app;
