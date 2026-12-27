const express = require("express");
const router = express.Router();
const upload = require("../middleware/sustainabilityUpload");
const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");
const {
  getEvents,
  getAdminEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
} = require("../controllers/sustainabilityEventController");

router.get("/", getEvents);
router.get("/admin", protect, admin, getAdminEvents);
router.get("/:id", getEvent);
router.post("/", protect, admin, upload.single("image"), createEvent);
router.put("/:id", protect, admin, upload.single("image"), updateEvent);
router.delete("/:id", protect, admin, deleteEvent);

module.exports = router;