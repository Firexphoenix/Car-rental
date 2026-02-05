// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const bookingController = require("../controllers/bookingController");

// GET /api/users - Lấy tất cả users
router.get("/", userController.getAllUsers);

// ⭐ ĐẶt route cụ thể TRƯỚC route /:id
// GET /api/users/:userId/bookings - Lấy booking theo user
router.get("/:userId/bookings", bookingController.getBookingsByUser);

// GET /api/users/:id - Lấy thông tin 1 user
router.get("/:id", userController.getUserById);

// POST /api/users - Tạo user mới
router.post("/", userController.createUser);

// PUT /api/users/:id - Cập nhật user
router.put("/:id", userController.updateUser);

// DELETE /api/users/:id - Xóa user
router.delete("/:id", userController.deleteUser);

module.exports = router;