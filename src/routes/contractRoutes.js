// routes/contractRoutes.js
const express = require("express");
const router = express.Router();
const contractController = require("../controllers/contractController");

// GET /api/contracts - Lấy tất cả contracts
router.get("/", contractController.getAllContracts);

// GET /api/contracts/status/:status - Lấy contract theo status
router.get("/status/:status", contractController.getContractsByStatus);

// GET /api/contracts/user/:userId - Lấy contract theo user
router.get("/user/:userId", contractController.getContractsByUser);

// GET /api/contracts/booking/:bookingId - Lấy contract theo booking
router.get("/booking/:bookingId", contractController.getContractByBookingId);

// GET /api/contracts/:id - Lấy thông tin 1 contract
router.get("/:id", contractController.getContractById);

// PUT /api/contracts/:id - Cập nhật contract
router.put("/:id", contractController.updateContract);

// DELETE /api/contracts/:id - Xóa contract
router.delete("/:id", contractController.deleteContract);

module.exports = router;
