// controllers/adminController.js
const Booking = require("../models/booking");

// Lấy tổng số booking
exports.getTotalBookings = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();

    res.json({
      success: true,
      data: {
        totalBookings,
      },
    });
  } catch (error) {
    console.error("Lỗi lấy tổng số booking:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// Lấy số lượng booking theo từng trạng thái
exports.getBookingsByStatusCount = async (req, res) => {
  try {
    console.log("📊 [BE] Lấy thống kê chi tiết bookings...");

    const stats = await Booking.aggregate([
      {
        $group: {
          _id: "$status", // Group theo status
          count: { $sum: 1 }, // Đếm số lượng
          totalRevenue: { $sum: "$totalPrice" }, // Tổng doanh thu
          avgRevenue: { $avg: "$totalPrice" }, // Trung bình
          minRevenue: { $min: "$totalPrice" }, // Thấp nhất
          maxRevenue: { $max: "$totalPrice" }, // Cao nhất
        },
      },
      {
        $sort: { count: -1 }, // Sắp xếp theo số lượng giảm dần
      },
    ]);

    console.log("✅ [BE] Stats chi tiết:", stats);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("❌ [BE] Lỗi lấy stats:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// ✅ QUAN TRỌNG: Sửa lại getBookingOverview để trả đúng format
exports.getBookingOverview = async (req, res) => {
  try {
    console.log("📊 [BE] Lấy tổng quan bookings...");

    // Đếm tổng số bookings
    const totalBookings = await Booking.countDocuments();

    // Đếm theo từng status
    const confirmedBookings = await Booking.countDocuments({
      status: "CONFIRMED",
    });
    const pendingBookings = await Booking.countDocuments({
      status: "PENDING",
    });
    const completedBookings = await Booking.countDocuments({
      status: "COMPLETED",
    });
    const cancelledBookings = await Booking.countDocuments({
      status: "CANCELLED",
    });

    // Tính tổng doanh thu (chỉ tính CONFIRMED + COMPLETED)
    const revenueResult = await Booking.aggregate([
      {
        $match: {
          status: { $in: ["CONFIRMED", "COMPLETED"] },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalPrice" },
        },
      },
    ]);

    const totalRevenue =
      revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    const overview = {
      totalBookings,
      confirmedBookings,
      pendingBookings,
      completedBookings,
      cancelledBookings,
      totalRevenue,
    };

    console.log("✅ [BE] Overview:", overview);

    res.json({
      success: true,
      data: overview,
    });
  } catch (error) {
    console.error("❌ [BE] Lỗi lấy overview:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};
