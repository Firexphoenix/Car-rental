// controllers/carController.js
const Car = require("../models/car");

exports.getAllCars = async (req, res) => {
  try {
    // ✅ THÊM populate owner
    const cars = await Car.find().populate(
      "owner",
      "username fullName email phone",
    );

    res.json({
      success: true,
      count: cars.length,
      data: cars,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách xe:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

exports.getCarById = async (req, res) => {
  try {
    // ✅ THÊM populate owner
    const car = await Car.findById(req.params.id).populate(
      "owner",
      "username fullName email phone",
    );

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy xe",
      });
    }

    res.json({
      success: true,
      data: car,
    });
  } catch (error) {
    console.error("Lỗi lấy thông tin xe:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

exports.createCar = async (req, res) => {
  try {
    // ✅ KIỂM TRA owner có được cung cấp không
    if (!req.body.owner) {
      return res.status(400).json({
        success: false,
        message: "Owner là bắt buộc",
      });
    }

    const car = new Car(req.body);
    await car.save();

    // ✅ Populate owner trước khi trả về
    await car.populate("owner", "username fullName email phone");

    res.status(201).json({
      success: true,
      message: "Tạo xe thành công",
      data: car,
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

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Biển số xe đã tồn tại",
      });
    }

    console.error("Lỗi tạo xe:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

exports.updateCar = async (req, res) => {
  try {
    const car = await Car.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("owner", "username fullName email phone"); // ✅ THÊM populate

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy xe",
      });
    }

    res.json({
      success: true,
      message: "Cập nhật xe thành công",
      data: car,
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

    console.error("Lỗi cập nhật xe:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

exports.deleteCar = async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy xe",
      });
    }

    res.json({
      success: true,
      message: "Xóa xe thành công",
    });
  } catch (error) {
    console.error("Lỗi xóa xe:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// ✅ API MỚI: Lấy xe theo owner
exports.getCarsByOwner = async (req, res) => {
  try {
    const cars = await Car.find({ owner: req.params.ownerId })
      .populate("owner", "username fullName email phone")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: cars.length,
      data: cars,
    });
  } catch (error) {
    console.error("Lỗi lấy xe theo owner:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};
