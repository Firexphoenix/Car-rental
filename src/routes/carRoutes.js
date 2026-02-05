// routes/carRoutes.js
const express = require("express");
const router = express.Router();
const carController = require("../controllers/carController");

router.get("/", carController.getAllCars);

// ✅ THÊM route mới - đặt TRƯỚC route /:id
router.get("/owner/:ownerId", carController.getCarsByOwner);

router.get("/:id", carController.getCarById);
router.post("/", carController.createCar);
router.put("/:id", carController.updateCar);
router.delete("/:id", carController.deleteCar);

module.exports = router;
