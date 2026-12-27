const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "United-Bulaqi-Khel/Administration",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    resource_type: "image",
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      return cb(null, true);
    }

    const error = new Error("Only JPG, PNG or WebP images are allowed.");
    error.status = 400;
    return cb(error);
  },
}).single("administrationImage");

// Return upload errors as JSON so the admin panel can show the reason
module.exports = (req, res, next) => {
  upload(req, res, (err) => {
    if (!err) return next();

    const isClientError = err instanceof multer.MulterError || err.status === 400;

    if (!isClientError) console.error(err);

    return res.status(isClientError ? 400 : 500).json({
      success: false,
      message:
        err.code === "LIMIT_FILE_SIZE"
          ? "Image must be 10 MB or smaller."
          : err.message || "Image upload failed.",
    });
  });
};
