const express = require("express");

const router = express.Router();

const {
  getEquipments,
  getEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  reorderEquipments,
} = require("../controllers/equipmentController");

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");
const imageUpload = require("../middleware/imageUpload");

const uploadImage = imageUpload("Equipment", "image");

// Public
router.get("/", getEquipments);
router.get("/:id", getEquipment);

// Admin (reorder must come before /:id)
router.put("/reorder", protect, admin, reorderEquipments);
router.post("/", protect, admin, uploadImage, createEquipment);
router.put("/:id", protect, admin, uploadImage, updateEquipment);
router.delete("/:id", protect, admin, deleteEquipment);

module.exports = router;
