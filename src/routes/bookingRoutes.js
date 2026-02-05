// routes/bookingRoutes.js
const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");

// GET /api/bookings - Lấy tất cả bookings
router.get("/", bookingController.getAllBookings);

// GET /api/bookings/status/:status - Lấy booking theo status
router.get("/status/:status", bookingController.getBookingsByStatus);

// GET /api/bookings/:id - Lấy thông tin 1 booking
router.get("/:id", bookingController.getBookingById);

// POST /api/bookings - Tạo booking mới
router.post("/", bookingController.createBooking);

// PUT /api/bookings/:id - Cập nhật booking
router.put("/:id", bookingController.updateBooking);

// DELETE /api/bookings/:id - Xóa booking
router.delete("/:id", bookingController.deleteBooking);

module.exports = router;