const express = require("express");
const cors = require("cors");

const app = express();

// Global middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

app.use(express.json());

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Sweety API is running",
  });
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api", require("./routes/private"));
app.use(require("./utils/errors").handle);
module.exports = app;
