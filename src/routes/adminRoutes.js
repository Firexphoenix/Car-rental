// routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");

// GET /api/admin/bookings/total - Lấy tổng số booking
router.get("/bookings/total", adminController.getTotalBookings);

// ✅ QUAN TRỌNG: Route này phải trả về array với min/max/avg
router.get("/bookings/stats", adminController.getBookingsByStatusCount);

// ✅ QUAN TRỌNG: Route này phải trả về object với các field riêng lẻ
router.get("/bookings/overview", adminController.getBookingOverview);

module.exports = router;
