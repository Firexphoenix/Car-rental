// controllers/ownerController.js
const Booking = require("../models/booking");
const Car = require("../models/car");

exports.getOwnerBookings = async (req, res) => {
  try {
    const { ownerId } = req.params;

    // Tìm tất cả xe thuộc owner này
    const ownerCars = await Car.find({ owner: ownerId }).select("_id");

    if (!ownerCars || ownerCars.length === 0) {
      return res.json({
        success: true,
        message: "Owner này chưa có xe nào",
        count: 0,
        data: [],
      });
    }

    // Lấy danh sách ID của các xe
    const carIds = ownerCars.map((car) => car._id);

    // Tìm tất cả booking liên quan đến các xe này
    const bookings = await Booking.find({ car: { $in: carIds } })
      .populate("user", "username fullName email phone")
      .populate("car", "licensePlate brand model pricePerDay owner")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("Lỗi lấy booking của owner:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};
