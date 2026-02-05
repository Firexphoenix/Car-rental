// models/Contract.js
const mongoose = require("mongoose");

const contractSchema = new mongoose.Schema(
  {
    // ... (Giữ nguyên phần khai báo Schema của bạn)
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: [true, "Booking là bắt buộc"],
      unique: true,
    },
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: [true, "Car là bắt buộc"],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User là bắt buộc"],
    },
    contractNumber: {
      type: String,
      unique: true,
    },
    customerName: {
      type: String,
      required: [true, "Tên khách hàng là bắt buộc"],
      trim: true,
    },
    customerEmail: {
      type: String,
      required: [true, "Email là bắt buộc"],
      lowercase: true,
      trim: true,
    },
    customerPhone: {
      type: String,
      required: [true, "Số điện thoại là bắt buộc"],
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, "Ngày bắt đầu là bắt buộc"],
    },
    endDate: {
      type: Date,
      required: [true, "Ngày kết thúc là bắt buộc"],
    },
    numberOfDays: {
      type: Number,
      required: true,
      min: [1, "Số ngày phải ít nhất 1"],
    },
    pricePerDay: {
      type: Number,
      required: true,
      min: [0, "Giá thuê không thể âm"],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: [0, "Tổng tiền không thể âm"],
    },
    depositAmount: {
      type: Number,
      default: 0,
      min: [0, "Tiền cọc không thể âm"],
    },
    status: {
      type: String,
      enum: {
        values: ["ACTIVE", "COMPLETED", "CANCELLED", "TERMINATED"],
        message: "{VALUE} không phải trạng thái hợp lệ",
      },
      default: "ACTIVE",
    },
    terms: [String],
    signedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: Date,
    cancelledAt: Date,
    notes: String,
  },
  {
    timestamps: true,
  },
);

// ✅ FIX 1: Chuyển sang async function, KHÔNG dùng tham số next
contractSchema.pre("save", async function () {
  if (this.isNew && !this.contractNumber) {
    // Tạo số hợp đồng unique dựa trên timestamp
    const now = new Date();
    const timestamp = now.getTime();
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0");
    this.contractNumber = `CT-${timestamp}-${random}`;
  }
  // Không cần gọi next()
});

// ✅ FIX 2: Middleware cập nhật timestamp cũng chuyển sang async
contractSchema.pre("save", async function () {
  if (this.isModified("status")) {
    if (this.status === "COMPLETED" && !this.completedAt) {
      this.completedAt = new Date();
    } else if (this.status === "CANCELLED" && !this.cancelledAt) {
      this.cancelledAt = new Date();
    }
  }
  // Không cần gọi next()
});

// Static method: Tạo contract từ booking
contractSchema.statics.createFromBooking = async function (booking, car, user) {
  // Kiểm tra xem booking đã có contract chưa
  const existingContract = await this.findOne({ booking: booking._id });
  if (existingContract) {
    // Thay vì throw Error (có thể làm crash app nếu không bắt đúng), ta trả về null hoặc existingContract
    // Tuy nhiên, logic controller đang handle try-catch nên throw cũng được.
    throw new Error("Booking này đã có contract");
  }

  const contract = new this({
    booking: booking._id,
    car: car._id,
    user: user._id,
    customerName: booking.customerName,
    customerEmail: booking.customerEmail,
    customerPhone: booking.customerPhone,
    startDate: booking.startDate,
    endDate: booking.endDate,
    numberOfDays: booking.numberOfDays,
    pricePerDay: booking.pricePerDay,
    totalAmount: booking.totalPrice,
    depositAmount: booking.totalPrice * 0.3, // Cọc 30%
    terms: [
      "Khách hàng phải có giấy phép lái xe hợp lệ",
      "Trả xe đúng giờ, trễ quá 2 tiếng tính thêm 1 ngày",
      "Khách hàng chịu trách nhiệm về vi phạm giao thông",
      "Bồi thường 100% nếu xe bị hư hỏng do lỗi khách hàng",
      "Thanh toán đầy đủ trước khi nhận xe",
      "Hoàn lại tiền cọc sau 7 ngày kể từ khi trả xe (nếu không có vi phạm)",
    ],
  });

  await contract.save();
  return contract;
};

// ... (Các phần instance method và virtuals giữ nguyên)
contractSchema.methods.complete = async function () {
  if (this.status === "COMPLETED") {
    throw new Error("Contract đã được hoàn thành");
  }
  this.status = "COMPLETED";
  this.completedAt = new Date();
  await this.save();
  return this;
};

contractSchema.methods.cancel = async function (reason) {
  if (this.status === "COMPLETED") {
    throw new Error("Không thể hủy contract đã hoàn thành");
  }
  this.status = "CANCELLED";
  this.cancelledAt = new Date();
  if (reason) {
    this.notes = reason;
  }
  await this.save();
  return this;
};

contractSchema.virtual("daysRemaining").get(function () {
  if (this.status !== "ACTIVE") return 0;
  const now = new Date();
  const end = new Date(this.endDate);
  const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
});

contractSchema.virtual("isExpired").get(function () {
  return this.status === "ACTIVE" && new Date() > new Date(this.endDate);
});

contractSchema.set("toJSON", { virtuals: true });
contractSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Contract", contractSchema);
