const cloudinary = require("../config/cloudinary");

// Best effort: a failed cleanup must never fail the request that triggered it
module.exports = async (public_id) => {
  if (!public_id) return;

  try {
    await cloudinary.uploader.destroy(public_id);
  } catch (err) {
    console.error("Failed to delete Cloudinary image:", err);
  }
};
