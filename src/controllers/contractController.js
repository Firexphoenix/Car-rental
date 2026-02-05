// controllers/contractController.js
const Contract = require("../models/contract");
const Booking = require("../models/booking");

exports.getAllContracts = async (req, res) => {
  try {
    const contracts = await Contract.find()
      // 👇 THAY ĐỔI Ở ĐÂY: Deep Populate cho Booking -> User
      .populate({
        path: "booking",
        select: "customerName startDate endDate status user", // Phải select field 'user'
        populate: {
          path: "user",
          select: "fullName email phone", // Lấy thông tin chi tiết của User trong Booking
        },
      })
      .populate("car", "licensePlate brand model")
      .populate("user", "username fullName email") // Đây là user của Contract (thường trùng với user của Booking)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: contracts.length,
      data: contracts,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách contract:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

exports.getContractById = async (req, res) => {
  try {
    const contractDoc = await Contract.findById(req.params.id)
      .populate({
        path: "booking",
        select: "status",
      })
      // Populate sâu vào xe để lấy thông tin chủ xe (nếu có trường owner trong Car)
      // Nếu mô hình của bạn là Công ty cho thuê (B2C), phần owner sẽ fix cứng.
      .populate({
        path: "car",
        populate: { path: "owner", select: "fullName email phone address idNumber" } // Giả sử Car có field owner
      })
      .populate("user", "fullName email phone address idNumber"); // Lấy cả address và CCCD của user

    if (!contractDoc) {
      return res.status(404).json({ success: false, message: "Không tìm thấy contract" });
    }

    // 1. Chuyển Mongoose Document sang Object thường để có thể thêm/sửa thuộc tính
    const contract = contractDoc.toObject();

    // 2. Tạo cấu trúc renterInfo (Lấy từ User hoặc từ thông tin lưu cứng trong Contract)
    contract.renterInfo = {
      fullName: contract.customerName || contract.user?.fullName,
      email: contract.customerEmail || contract.user?.email,
      phone: contract.customerPhone || contract.user?.phone,
      address: contract.user?.address || "Chưa cập nhật", // Cần đảm bảo User model có field này
      idNumber: contract.user?.idNumber || "Chưa cập nhật", // Cần đảm bảo User model có field này
    };

    // 3. Tạo cấu trúc ownerInfo 
    // TRƯỜNG HỢP A: Nếu xe của công ty (B2C) -> Điền thông tin cố định
    contract.ownerInfo = {
      fullName: "CÔNG TY CHO THUÊ XE AUTO RENTAL",
      email: "support@autorental.com",
      phone: "1900 1234",
      address: "123 Đường ABC, Quận 1, TP.HCM",
      idNumber: "0123456789 (MST)",
    };

    /* // TRƯỜNG HỢP B: Nếu là mô hình P2P (Xe của chủ xe khác)
    // Bạn cần đảm bảo Model Car có field 'owner' trỏ tới User
    if (contract.car && contract.car.owner) {
        contract.ownerInfo = {
            fullName: contract.car.owner.fullName,
            email: contract.car.owner.email,
            phone: contract.car.owner.phone,
            address: contract.car.owner.address,
            idNumber: contract.car.owner.idNumber
        };
    }
    */

    res.json({
      success: true,
      data: contract, // Lúc này contract đã có renterInfo và ownerInfo
    });

  } catch (error) {
    console.error("Lỗi lấy thông tin contract:", error);
    res.status(500).json({ success: false, message: "Lỗi server", error: error.message });
  }
};

exports.getContractByBookingId = async (req, res) => {
  try {
    const contract = await Contract.findOne({ booking: req.params.bookingId })
      .populate("booking", "customerName startDate endDate status")
      .populate("car", "licensePlate brand model pricePerDay")
      .populate("user", "username fullName");

    if (!contract) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy contract cho booking này",
      });
    }

    res.json({
      success: true,
      data: contract,
    });
  } catch (error) {
    console.error("Lỗi lấy contract theo booking:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

exports.updateContract = async (req, res) => {
  try {
    const contract = await Contract.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("booking", "customerName")
      .populate("car", "licensePlate brand model")
      .populate("user", "username fullName");

    if (!contract) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy contract",
      });
    }

    res.json({
      success: true,
      message: "Cập nhật contract thành công",
      data: contract,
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

    console.error("Lỗi cập nhật contract:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

exports.deleteContract = async (req, res) => {
  try {
    const contract = await Contract.findByIdAndDelete(req.params.id);

    if (!contract) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy contract",
      });
    }

    res.json({
      success: true,
      message: "Xóa contract thành công",
    });
  } catch (error) {
    console.error("Lỗi xóa contract:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// API mới: Lấy contract theo user
exports.getContractsByUser = async (req, res) => {
  try {
    const contracts = await Contract.find({ user: req.params.userId })
      .populate("booking", "customerName startDate endDate")
      .populate("car", "licensePlate brand model")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: contracts.length,
      data: contracts,
    });
  } catch (error) {
    console.error("Lỗi lấy contract theo user:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// API mới: Lấy contract theo status
exports.getContractsByStatus = async (req, res) => {
  try {
    const { status } = req.params;

    const validStatuses = ["ACTIVE", "COMPLETED", "CANCELLED", "TERMINATED"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status không hợp lệ. Chỉ chấp nhận: ${validStatuses.join(", ")}`,
      });
    }

    const contracts = await Contract.find({ status })
      .populate("booking", "customerName")
      .populate("car", "licensePlate brand model")
      .populate("user", "username fullName")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: contracts.length,
      data: contracts,
    });
  } catch (error) {
    console.error("Lỗi lấy contract theo status:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};
