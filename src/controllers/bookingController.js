// controllers/bookingController.js
const Booking = require("../models/booking");
const Car = require("../models/car");
const User = require("../models/user");
const Contract = require("../models/contract");

exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "username fullName email phone owner")
      .populate("car", "licensePlate brand model pricePerDay")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách booking:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("user", "username fullName email phone")
      .populate("car", "licensePlate brand model year color pricePerDay owner");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy booking",
      });
    }

    res.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error("Lỗi lấy thông tin booking:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

exports.createBooking = async (req, res) => {
  try {
    console.log("📥 [BE] Nhận request tạo booking:", req.body);

    const {
      user, // ← Đổi từ userId → user
      car, // ← Đổi từ carId → car
      startDate,
      endDate,
      notes,
      status,
    } = req.body;

    // Validate dữ liệu
    if (!user || !car || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message:
          "Vui lòng cung cấp đầy đủ thông tin: user, car, startDate, endDate",
      });
    }

    // Kiểm tra user có tồn tại không
    const userDoc = await User.findById(user);
    if (!userDoc) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy user",
      });
    }

    // Kiểm tra xe có tồn tại không
    const carDoc = await Car.findById(car);
    if (!carDoc) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy xe",
      });
    }

    // Kiểm tra xe có sẵn sàng không
    if (carDoc.status !== "AVAILABLE") {
      return res.status(400).json({
        success: false,
        message: `Xe không khả dụng. Trạng thái hiện tại: ${carDoc.status}`,
      });
    }

    // Kiểm tra trùng lịch
    const hasConflict = await Booking.checkConflict(car, startDate, endDate);
    if (hasConflict) {
      return res.status(409).json({
        success: false,
        message: "Xe đã được đặt trong khoảng thời gian này",
      });
    }

    // Tạo booking
    const booking = new Booking({
      user: user,
      car: car,
      customerName: userDoc.fullName, // ← Lấy từ user document
      customerEmail: userDoc.email, // ← Lấy từ user document
      customerPhone: userDoc.phone, // ← Lấy từ user document
      startDate,
      endDate,
      pricePerDay: carDoc.pricePerDay,
      status: status || "CONFIRMED", // ← Lấy từ form hoặc mặc định CONFIRMED
      notes,
    });

    await booking.save();

    // Populate thông tin để trả về
    await booking.populate("user", "username fullName email phone");
    await booking.populate("car", "licensePlate brand model pricePerDay");

    // ✅ TẠO CONTRACT TỰ ĐỘNG nếu status là CONFIRMED
    let contract = null;
    if (booking.status === "CONFIRMED") {
      contract = await Contract.createFromBooking(booking, carDoc, userDoc);

      // Cập nhật trạng thái xe thành RENTED
      await Car.findByIdAndUpdate(car, { status: "RENTED" });
    }

    console.log("✅ [BE] Tạo booking thành công:", booking._id);

    res.status(201).json({
      success: true,
      message: "Tạo booking thành công",
      data: {
        booking,
        contract,
      },
    });
  } catch (error) {
    // Xử lý lỗi validation của Mongoose
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Dữ liệu không hợp lệ",
        errors: messages,
      });
    }

    console.error("❌ [BE] Lỗi tạo booking:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};  

exports.updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Lấy booking hiện tại
    const currentBooking = await Booking.findById(id);
    if (!currentBooking) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy booking",
      });
    }

    // Nếu cập nhật ngày tháng, kiểm tra trùng lịch
    if (updateData.startDate || updateData.endDate) {
      const startDate = updateData.startDate || currentBooking.startDate;
      const endDate = updateData.endDate || currentBooking.endDate;

      const hasConflict = await Booking.checkConflict(
        currentBooking.car,
        startDate,
        endDate,
        id,
      );

      if (hasConflict) {
        return res.status(409).json({
          success: false,
          message: "Xe đã được đặt trong khoảng thời gian này",
        });
      }
    }

    const oldStatus = currentBooking.status;

    // Cập nhật booking
    const updatedBooking = await Booking.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate("user", "username fullName email phone")
      .populate("car", "licensePlate brand model pricePerDay");

    if (!updatedBooking) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy booking",
      });
    }

    // Nếu status chuyển từ PENDING → CONFIRMED, tạo contract
    if (oldStatus !== "CONFIRMED" && updatedBooking.status === "CONFIRMED") {
      // Kiểm tra xem đã có contract chưa
      const existingContract = await Contract.findOne({ booking: id });

      if (!existingContract) {
        // Tạo contract mới
        const contract = await Contract.createFromBooking(
          updatedBooking,
          updatedBooking.car,
          updatedBooking.user,
        );

        // Cập nhật status xe
        await Car.findByIdAndUpdate(updatedBooking.car._id, {
          status: "RENTED",
        });

        return res.json({
          success: true,
          message: "Cập nhật booking và tạo contract thành công",
          data: {
            booking: updatedBooking,
            contract: contract,
          },
        });
      }
    }

    res.json({
      success: true,
      message: "Cập nhật booking thành công",
      data: updatedBooking,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Dữ liệu không hợp lệ",
        errors: messages,
      });
    }

    console.error("Lỗi cập nhật booking:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

exports.deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy booking",
      });
    }

    res.json({
      success: true,
      message: "Xóa booking thành công",
    });
  } catch (error) {
    console.error("Lỗi xóa booking:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// API: Lấy booking theo user
exports.getBookingsByUser = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.params.userId })
      .populate("car", "licensePlate brand model pricePerDay")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("Lỗi lấy booking theo user:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// API: Lấy booking theo status
exports.getBookingsByStatus = async (req, res) => {
  try {
    const { status } = req.params;

    const validStatuses = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status không hợp lệ. Chỉ chấp nhận: ${validStatuses.join(", ")}`,
      });
    }

    const bookings = await Booking.find({ status })
      .populate("user", "username fullName")
      .populate("car", "licensePlate brand model")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("Lỗi lấy booking theo status:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};
