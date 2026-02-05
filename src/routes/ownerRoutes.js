// routes/ownerRoutes.js
const express = require("express");
const router = express.Router();
const ownerController = require("../controllers/ownerController");

// GET /api/owner/:ownerId/bookings - Lấy tất cả booking của xe thuộc owner
router.get("/:ownerId/bookings", ownerController.getOwnerBookings);

module.exports = router;
