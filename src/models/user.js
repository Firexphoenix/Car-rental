// models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username là bắt buộc"],
      unique: true,
      trim: true,
      minlength: [3, "Username phải có ít nhất 3 ký tự"],
    },
    email: {
      type: String,
      required: [true, "Email là bắt buộc"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email không hợp lệ"],
    },
    password: {
      type: String,
      required: [true, "Password là bắt buộc"],
      minlength: [6, "Password phải có ít nhất 6 ký tự"],
    },
    fullName: {
      type: String,
      required: [true, "Họ tên là bắt buộc"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Số điện thoại là bắt buộc"],
      match: [/^[0-9]{10}$/, "Số điện thoại phải có 10 chữ số"],
    },
    role: {
      type: String,
      enum: {
        values: ["USER", "ADMIN"],
        message: "{VALUE} không phải role hợp lệ",
      },
      default: "USER",
    },
    status: {
      type: String,
      enum: {
        values: ["ACTIVE", "INACTIVE", "BANNED"],
        message: "{VALUE} không phải status hợp lệ",
      },
      default: "ACTIVE",
    },
  },
  {
    timestamps: true, // Tự động tạo createdAt và updatedAt
  },
);

module.exports = mongoose.model("User", userSchema);
