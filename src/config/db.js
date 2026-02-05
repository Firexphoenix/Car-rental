// config/db.js
const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("❌ MONGO_URI chưa được cấu hình trong .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ Kết nối MongoDB thành công!");
    console.log(`📦 Database: ${mongoose.connection.name}`);
  } catch (error) {
    console.error("❌ Lỗi kết nối MongoDB:", error.message);
    process.exit(1);
  }
};

const closeDB = async () => {
  await mongoose.connection.close();
  console.log("🔌 Đã ngắt kết nối MongoDB");
};

module.exports = { connectDB, closeDB };
