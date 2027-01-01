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
const path = require("node:path");
const dist = path.resolve(__dirname, "../../client/dist");
app.use(express.static(dist));
app.get(["/", "/login", "/register", "/reports", "/readings"], (req, res) =>
  res.sendFile(path.join(dist, "index.html")),
);
app.use(require("./utils/errors").handle);
module.exports = app;
