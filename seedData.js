// seedData.js
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./src/models/user");
const Car = require("./src/models/car");
const Booking = require("./src/models/booking");
const Contract = require("./src/models/contract");

// Dữ liệu Users
const users = [
  {
    username: "admin",
    email: "admin@carrental.com",
    password: "admin123",
    fullName: "Lê Vũ Minh Hoàng",
    phone: "0123456789",
    role: "ADMIN",
    status: "ACTIVE",
  },
  {
    username: "owner1",
    email: "owner1@example.com",
    password: "owner123",
    fullName: "Nguyễn Văn Tài", // Chủ xe
    phone: "0987654321",
    role: "USER",
    status: "ACTIVE",
  },
  {
    username: "owner2",
    email: "owner2@example.com",
    password: "owner123",
    fullName: "Trần Thị Loan", // Chủ xe
    phone: "0912345678",
    role: "USER",
    status: "ACTIVE",
  },
  {
    username: "user1",
    email: "user1@example.com",
    password: "user123",
    fullName: "Lê Văn Khách", // Khách thuê xe
    phone: "0909876543",
    role: "USER",
    status: "ACTIVE",
  },
  {
    username: "user2",
    email: "user2@example.com",
    password: "user123",
    fullName: "Phạm Thị Mai", // Khách thuê xe
    phone: "0908765432",
    role: "USER",
    status: "ACTIVE",
  },
];

// Dữ liệu Cars (owner sẽ được gán sau khi tạo users)
const carsTemplate = [
  {
    licensePlate: "29A-12345",
    brand: "Toyota",
    model: "Vios",
    year: 2023,
    color: "Trắng",
    seats: 5,
    transmission: "AUTOMATIC",
    fuelType: "PETROL",
    pricePerDay: 500000,
    status: "AVAILABLE",
    description: "Xe sedan sang trọng, tiết kiệm nhiên liệu",
    features: ["Camera 360", "Cảm biến lùi", "Bluetooth", "GPS"],
    images: ["vios1.jpg", "vios2.jpg"],
    ownerIndex: 1, // owner1
  },
  {
    licensePlate: "30B-67890",
    brand: "Honda",
    model: "CR-V",
    year: 2024,
    color: "Đen",
    seats: 7,
    transmission: "AUTOMATIC",
    fuelType: "PETROL",
    pricePerDay: 800000,
    status: "AVAILABLE",
    description: "SUV 7 chỗ rộng rãi, phù hợp gia đình",
    features: ["Camera 360", "Cảm biến lùi", "Cruise Control", "Sunroof"],
    images: ["crv1.jpg", "crv2.jpg"],
    ownerIndex: 1, // owner1
  },
  {
    licensePlate: "51C-11111",
    brand: "Ford",
    model: "Ranger",
    year: 2023,
    color: "Xanh",
    seats: 5,
    transmission: "AUTOMATIC",
    fuelType: "DIESEL",
    pricePerDay: 900000,
    status: "AVAILABLE",
    description: "Bán tải mạnh mẽ, phù hợp đường xa",
    features: ["4x4", "Camera lùi", "Bluetooth", "GPS"],
    images: ["ranger1.jpg", "ranger2.jpg"],
    ownerIndex: 2, // owner2
  },
  {
    licensePlate: "92D-22222",
    brand: "Mazda",
    model: "CX-5",
    year: 2024,
    color: "Đỏ",
    seats: 5,
    transmission: "AUTOMATIC",
    fuelType: "PETROL",
    pricePerDay: 750000,
    status: "AVAILABLE",
    description: "SUV cao cấp, thiết kế thể thao",
    features: [
      "Camera 360",
      "Cảm biến va chạm",
      "Adaptive Cruise Control",
      "Leather seats",
    ],
    images: ["cx5_1.jpg", "cx5_2.jpg"],
    ownerIndex: 2, // owner2
  },
  {
    licensePlate: "43E-33333",
    brand: "Hyundai",
    model: "Accent",
    year: 2023,
    color: "Bạc",
    seats: 5,
    transmission: "MANUAL",
    fuelType: "PETROL",
    pricePerDay: 400000,
    status: "AVAILABLE",
    description: "Xe sedan kinh tế, phù hợp đi phố",
    features: ["Bluetooth", "USB", "ABS"],
    images: ["accent1.jpg", "accent2.jpg"],
    ownerIndex: 1, // owner1
  },
  {
    licensePlate: "59F-44444",
    brand: "VinFast",
    model: "VF 8",
    year: 2024,
    color: "Xanh dương",
    seats: 5,
    transmission: "AUTOMATIC",
    fuelType: "ELECTRIC",
    pricePerDay: 1200000,
    status: "AVAILABLE",
    description: "SUV điện cao cấp, công nghệ hiện đại",
    features: [
      "Autonomous driving",
      "Camera 360",
      "Wireless charging",
      "Premium sound system",
    ],
    images: ["vf8_1.jpg", "vf8_2.jpg"],
    ownerIndex: 2, // owner2
  },
];

async function seedDatabase() {
  try {
    // Kết nối MongoDB
    await mongoose.connect("mongodb://localhost:27017/car_rental");
    console.log("✅ Kết nối MongoDB thành công!");
    console.log("=".repeat(80));

    // ===== XÓA DỮ LIỆU CŨ =====
    console.log("\n🗑️  Đang xóa dữ liệu cũ...");
    await User.deleteMany({});
    await Car.deleteMany({});
    await Booking.deleteMany({});
    await Contract.deleteMany({});
    console.log("✅ Đã xóa dữ liệu cũ");

    // ===== THÊM USERS =====
    console.log("\n👥 Đang thêm users...");
    const createdUsers = await User.insertMany(users);
    console.log(`✅ Đã thêm ${createdUsers.length} users`);

    console.log("\n📋 Danh sách Users:");
    console.log("-".repeat(80));
    createdUsers.forEach((user, index) => {
      const roleLabel =
        index === 0 ? "ADMIN" : index <= 2 ? "OWNER" : "CUSTOMER";
      console.log(
        `${index + 1}. ${user.fullName.padEnd(25)} | ${user.username.padEnd(12)} | ${roleLabel.padEnd(10)} | ${user.email}`,
      );
      console.log(`   ID: ${user._id}`);
    });

    // ===== THÊM CARS (với owner) =====
    console.log("\n🚗 Đang thêm cars...");
    const carsWithOwner = carsTemplate.map((carTemplate) => {
      const { ownerIndex, ...carData } = carTemplate;
      return {
        ...carData,
        owner: createdUsers[ownerIndex]._id,
      };
    });

    const createdCars = await Car.insertMany(carsWithOwner);
    console.log(`✅ Đã thêm ${createdCars.length} cars`);

    console.log("\n📋 Danh sách Cars:");
    console.log("-".repeat(80));
    createdCars.forEach((car, index) => {
      const ownerName =
        createdUsers.find((u) => u._id.equals(car.owner))?.fullName || "N/A";
      console.log(
        `${index + 1}. ${car.licensePlate.padEnd(12)} | ${car.brand.padEnd(10)} ${car.model.padEnd(15)} | ${car.year} | ${car.pricePerDay.toLocaleString("vi-VN").padStart(10)}đ/ngày`,
      );
      console.log(`   Owner: ${ownerName} (${car.owner})`);
    });

    // ===== THÔNG TIN QUAN TRỌNG =====
    console.log("\n" + "=".repeat(80));
    console.log("🎉 SEED DỮ LIỆU THÀNH CÔNG!");
    console.log("=".repeat(80));

    console.log("\n📝 THÔNG TIN ĐỂ TEST API:");
    console.log("-".repeat(80));

    console.log("\n1️⃣  USER IDs:");
    createdUsers.forEach((user, index) => {
      const role =
        index === 0 ? "(ADMIN)" : index <= 2 ? "(OWNER)" : "(CUSTOMER)";
      console.log(
        `   ${index + 1}. ${user.username.padEnd(10)} ${role.padEnd(12)} ${user.fullName.padEnd(20)}: ${user._id}`,
      );
    });

    console.log("\n2️⃣  CAR IDs:");
    createdCars.forEach((car, index) => {
      const ownerName =
        createdUsers.find((u) => u._id.equals(car.owner))?.username || "N/A";
      console.log(
        `   ${index + 1}. ${car.brand.padEnd(10)} ${car.model.padEnd(15)} (${car.licensePlate}) - Owner: ${ownerName.padEnd(10)}: ${car._id}`,
      );
    });

    console.log("\n3️⃣  OWNER INFO:");
    console.log("-".repeat(80));
    const owner1Cars = createdCars.filter((car) =>
      car.owner.equals(createdUsers[1]._id),
    );
    const owner2Cars = createdCars.filter((car) =>
      car.owner.equals(createdUsers[2]._id),
    );

    console.log(
      `\n   👤 ${createdUsers[1].fullName} (${createdUsers[1].username}) - ID: ${createdUsers[1]._id}`,
    );
    console.log(`      Sở hữu ${owner1Cars.length} xe:`);
    owner1Cars.forEach((car) => {
      console.log(`      - ${car.brand} ${car.model} (${car.licensePlate})`);
    });

    console.log(
      `\n   👤 ${createdUsers[2].fullName} (${createdUsers[2].username}) - ID: ${createdUsers[2]._id}`,
    );
    console.log(`      Sở hữu ${owner2Cars.length} xe:`);
    owner2Cars.forEach((car) => {
      console.log(`      - ${car.brand} ${car.model} (${car.licensePlate})`);
    });

    console.log("\n4️⃣  TEST CASE - TẠO BOOKING MỚI:");
    console.log("-".repeat(80));
    console.log("POST http://localhost:3000/api/bookings");
    console.log("Content-Type: application/json\n");
    const testBooking = {
      userId: createdUsers[3]._id.toString(), // user1 (khách thuê)
      carId: createdCars[0]._id.toString(),
      customerName: createdUsers[3].fullName,
      customerEmail: createdUsers[3].email,
      customerPhone: createdUsers[3].phone,
      startDate: "2025-01-25",
      endDate: "2025-01-30",
      notes: "Đặt xe đi du lịch",
    };
    console.log(JSON.stringify(testBooking, null, 2));

    console.log("\n5️⃣  TEST CASE - XEM BOOKINGS CỦA OWNER:");
    console.log("-".repeat(80));
    console.log(
      `GET http://localhost:3000/api/owner/${createdUsers[1]._id}/bookings`,
    );
    console.log(
      `    -> Xem tất cả bookings của xe thuộc ${createdUsers[1].fullName}\n`,
    );
    console.log(
      `GET http://localhost:3000/api/owner/${createdUsers[2]._id}/bookings`,
    );
    console.log(
      `    -> Xem tất cả bookings của xe thuộc ${createdUsers[2].fullName}`,
    );

    console.log("\n6️⃣  TEST CASE - XEM XE CỦA OWNER:");
    console.log("-".repeat(80));
    console.log(
      `GET http://localhost:3000/api/cars/owner/${createdUsers[1]._id}`,
    );
    console.log(`    -> Xem tất cả xe của ${createdUsers[1].fullName}\n`);
    console.log(
      `GET http://localhost:3000/api/cars/owner/${createdUsers[2]._id}`,
    );
    console.log(`    -> Xem tất cả xe của ${createdUsers[2].fullName}`);

    console.log("\n7️⃣  TEST CASE - ADMIN STATISTICS:");
    console.log("-".repeat(80));
    console.log("GET http://localhost:3000/api/admin/bookings/total");
    console.log("    -> Xem tổng số bookings\n");
    console.log("GET http://localhost:3000/api/admin/bookings/stats");
    console.log("    -> Xem thống kê bookings theo status\n");
    console.log("GET http://localhost:3000/api/admin/bookings/overview");
    console.log("    -> Xem tổng quan bookings");

    console.log("\n8️⃣  CÁC API ENDPOINTS:");
    console.log("-".repeat(80));
    console.log("📌 BOOKINGS:");
    console.log(
      "   GET    /api/bookings                    - Lấy tất cả bookings",
    );
    console.log(
      "   GET    /api/bookings/:id                - Lấy booking theo ID",
    );
    console.log(
      "   GET    /api/users/:userId/bookings      - Lấy booking theo user",
    );
    console.log(
      "   GET    /api/bookings/status/:status     - Lấy booking theo status",
    );
    console.log("   POST   /api/bookings                    - Tạo booking mới");
    console.log(
      "   PUT    /api/bookings/:id                - Cập nhật booking",
    );
    console.log("   DELETE /api/bookings/:id                - Xóa booking");

    console.log("\n📌 CONTRACTS:");
    console.log(
      "   GET    /api/contracts                   - Lấy tất cả contracts",
    );
    console.log(
      "   GET    /api/contracts/:id               - Lấy contract theo ID",
    );
    console.log(
      "   GET    /api/contracts/booking/:bookingId - Lấy contract theo booking",
    );
    console.log(
      "   GET    /api/contracts/user/:userId      - Lấy contract theo user",
    );
    console.log(
      "   GET    /api/contracts/status/:status    - Lấy contract theo status",
    );
    console.log(
      "   PUT    /api/contracts/:id               - Cập nhật contract",
    );
    console.log("   DELETE /api/contracts/:id               - Xóa contract");

    console.log("\n📌 USERS:");
    console.log(
      "   GET    /api/users                       - Lấy tất cả users",
    );
    console.log(
      "   GET    /api/users/:id                   - Lấy user theo ID",
    );
    console.log("   POST   /api/users                       - Tạo user mới");
    console.log("   PUT    /api/users/:id                   - Cập nhật user");
    console.log("   DELETE /api/users/:id                   - Xóa user");

    console.log("\n📌 CARS:");
    console.log("   GET    /api/cars                        - Lấy tất cả cars");
    console.log("   GET    /api/cars/:id                    - Lấy car theo ID");
    console.log(
      "   GET    /api/cars/owner/:ownerId         - Lấy xe theo owner",
    );
    console.log("   POST   /api/cars                        - Tạo car mới");
    console.log("   PUT    /api/cars/:id                    - Cập nhật car");
    console.log("   DELETE /api/cars/:id                    - Xóa car");

    console.log("\n📌 OWNER:");
    console.log(
      "   GET    /api/owner/:ownerId/bookings     - Xem bookings của xe thuộc owner",
    );

    console.log("\n📌 ADMIN:");
    console.log(
      "   GET    /api/admin/bookings/total        - Xem tổng số bookings",
    );
    console.log(
      "   GET    /api/admin/bookings/stats        - Xem thống kê theo status",
    );
    console.log(
      "   GET    /api/admin/bookings/overview     - Xem tổng quan bookings",
    );

    console.log("\n" + "=".repeat(80));
    console.log("✨ Bạn có thể bắt đầu test API ngay bây giờ!");
    console.log(
      "💡 TIP: Tạo booking với status CONFIRMED để tự động tạo contract",
    );
    console.log("💡 TIP: Owner có thể xem bookings của các xe mình sở hữu");
    console.log("=".repeat(80));

    process.exit(0);
  } catch (error) {
    console.error("\n❌ LỖI:", error.message);
    if (error.errors) {
      console.error("Chi tiết lỗi validation:");
      Object.keys(error.errors).forEach((key) => {
        console.error(`  - ${key}: ${error.errors[key].message}`);
      });
    }
    process.exit(1);
  }
}

seedDatabase();
