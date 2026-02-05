// server.js
require("dotenv").config();
const express = require("express");
const { connectDB, closeDB } = require("./src/config/db");

// Import routes
const userRoutes = require("./src/routes/userRoutes");
const carRoutes = require("./src/routes/carRoutes");
const bookingRoutes = require("./src/routes/bookingRoutes");
const contractRoutes = require("./src/routes/contractRoutes");
const ownerRoutes = require("./src/routes/ownerRoutes");
const adminRoutes = require("./src/routes/adminRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

/* ================= LOG REQUEST ================= */
app.use((req, res, next) => {
  console.log(`📡 [API] ${req.method} ${req.originalUrl}`);
  next();
});

/* ================= CORS ================= */
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", process.env.CLIENT_URL || "*");
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization",
  );

  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }

  next();
});

/* ================= BODY PARSER ================= */
app.use(express.json());

async function startServer() {
  try {
    await connectDB();

    /* ================= ROOT ================= */
    app.get("/", (req, res) => {
      res.json({
        message: "🚗 Car Rental API with Mongoose",
        version: "2.0.0",
        status: "Running",
      });
    });

    /* ================= ROUTES ================= */
    app.use("/api/users", userRoutes);
    app.use("/api/cars", carRoutes);
    app.use("/api/bookings", bookingRoutes);
    app.use("/api/contracts", contractRoutes);
    app.use("/api/owner", ownerRoutes);
    app.use("/api/admin", adminRoutes);

    /* ================= START ================= */
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌍 Client URL: ${process.env.CLIENT_URL || "ALL"}`);
    });
  } catch (error) {
    console.error("❌ Server start failed:", error);
    process.exit(1);
  }
}

startServer();

/* ================= GRACEFUL SHUTDOWN ================= */
process.on("SIGINT", async () => {
  console.log("\n🛑 Shutting down server...");
  await closeDB();
  process.exit(0);
});
