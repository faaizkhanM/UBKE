const mongoose = require("mongoose");

// One record per email. Only a hash of the code is stored.
const passwordResetSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },

  // null once the code has been used
  codeHash: { type: String, default: null },
  expiresAt: { type: Date, default: null },
  attempts: { type: Number, default: 0 },

  // Limits how many codes can be requested per window
  windowStart: { type: Date, required: true },
  sentCount: { type: Number, default: 0 },

  // MongoDB removes the record a day after the last code
  lastSentAt: { type: Date, required: true, expires: 24 * 60 * 60 },
});

module.exports = mongoose.model("PasswordReset", passwordResetSchema);
