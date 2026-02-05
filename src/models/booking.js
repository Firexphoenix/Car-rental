// models/Booking.js
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User là bắt buộc"],
    },
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: [true, "Car là bắt buộc"],
    },
    customerName: {
      type: String,
      required: [true, "Tên khách hàng là bắt buộc"],
      trim: true,
    },
    customerEmail: {
      type: String,
      required: [true, "Email khách hàng là bắt buộc"],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email không hợp lệ"],
    },
    customerPhone: {
      type: String,
      required: [true, "Số điện thoại khách hàng là bắt buộc"],
      match: [/^[0-9]{10}$/, "Số điện thoại phải có 10 chữ số"],
    },
    startDate: {
      type: Date,
      required: [true, "Ngày bắt đầu là bắt buộc"],
    },
    endDate: {
      type: Date,
      required: [true, "Ngày kết thúc là bắt buộc"],
      validate: {
        validator: function (value) {
          return value > this.startDate;
        },
        message: "Ngày kết thúc phải sau ngày bắt đầu",
      },
    },
    numberOfDays: {
      type: Number,
      min: [1, "Số ngày thuê phải ít nhất 1 ngày"],
    },
    pricePerDay: {
      type: Number,
      required: true,
      min: [0, "Giá thuê không thể âm"],
    },
    totalPrice: {
      type: Number,
      min: [0, "Tổng tiền không thể âm"],
    },
    status: {
      type: String,
      enum: {
        values: ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"],
        message: "{VALUE} không phải trạng thái hợp lệ",
      },
      default: "PENDING",
    },
    notes: String,
  },
  {
    timestamps: true,
  },
);

bookingSchema.pre("save", async function () {
  if (
    this.isNew ||
    this.isModified("startDate") ||
    this.isModified("endDate") ||
    this.isModified("pricePerDay")
  ) {
    // Tính số ngày thuê
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    // Tính chênh lệch milliseconds và đổi ra ngày
    const diffTime = Math.abs(end - start);
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    this.numberOfDays = days > 0 ? days : 1; // Tối thiểu 1 ngày

    // Tính tổng tiền
    this.totalPrice = this.pricePerDay * this.numberOfDays;
  }
});

// Method: Kiểm tra trùng lịch
bookingSchema.statics.checkConflict = async function (
  carId,
  startDate,
  endDate,
  excludeBookingId = null,
) {
  const query = {
    car: carId,
    status: { $in: ["PENDING", "CONFIRMED"] }, // Chỉ check các đơn đang chờ hoặc đã duyệt
    $or: [
      {
        startDate: { $lte: startDate },
        endDate: { $gte: startDate },
      },
      {
        startDate: { $lte: endDate },
        endDate: { $gte: endDate },
      },
      {
        startDate: { $gte: startDate },
        endDate: { $lte: endDate },
      },
    ],
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const conflictBooking = await this.findOne(query);
  return conflictBooking !== null;
};

module.exports = mongoose.model("Booking", bookingSchema);
