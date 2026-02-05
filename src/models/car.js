// models/Car.js
const mongoose = require("mongoose");

const carSchema = new mongoose.Schema(
  {
    // ✅ THÊM TRƯỜNG OWNER
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Owner là bắt buộc"],
    },
    licensePlate: {
      type: String,
      required: [true, "Biển số xe là bắt buộc"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    brand: {
      type: String,
      required: [true, "Hãng xe là bắt buộc"],
      trim: true,
    },
    model: {
      type: String,
      required: [true, "Model xe là bắt buộc"],
      trim: true,
    },
    year: {
      type: Number,
      required: [true, "Năm sản xuất là bắt buộc"],
      min: [2000, "Năm sản xuất phải từ 2000 trở lên"],
      max: [
        new Date().getFullYear(),
        "Năm sản xuất không được vượt quá năm hiện tại",
      ],
    },
    color: {
      type: String,
      required: [true, "Màu xe là bắt buộc"],
      trim: true,
    },
    seats: {
      type: Number,
      required: [true, "Số chỗ ngồi là bắt buộc"],
      min: [2, "Số chỗ ngồi tối thiểu là 2"],
      max: [50, "Số chỗ ngồi tối đa là 50"],
    },
    transmission: {
      type: String,
      enum: {
        values: ["AUTOMATIC", "MANUAL"],
        message: "{VALUE} không phải loại hộp số hợp lệ",
      },
      required: [true, "Loại hộp số là bắt buộc"],
    },
    fuelType: {
      type: String,
      enum: {
        values: ["PETROL", "DIESEL", "ELECTRIC", "HYBRID"],
        message: "{VALUE} không phải loại nhiên liệu hợp lệ",
      },
      required: [true, "Loại nhiên liệu là bắt buộc"],
    },
    pricePerDay: {
      type: Number,
      required: [true, "Giá thuê theo ngày là bắt buộc"],
      min: [0, "Giá thuê không thể âm"],
    },
    status: {
      type: String,
      enum: {
        values: ["AVAILABLE", "RENTED", "MAINTENANCE", "UNAVAILABLE"],
        message: "{VALUE} không phải trạng thái hợp lệ",
      },
      default: "AVAILABLE",
    },
    images: [String],
    description: String,
    features: [String],
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Car", carSchema);
