const express = require("express");

const router = express.Router();

const {
  register,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");
const rateLimit = require("../middleware/rateLimit");

// Shared by the three password reset steps
const resetLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 30 });

// Creates admin portal accounts with any role, so Super Admin only
router.post("/register", protect, admin, register);

router.post("/login", login);

router.post("/forgot-password", resetLimit, forgotPassword);

router.post("/verify-otp", resetLimit, verifyOtp);

router.post("/reset-password", resetLimit, resetPassword);

module.exports = router;