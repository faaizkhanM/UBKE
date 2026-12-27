const express = require("express");

const router = express.Router();

const {
    getWebsiteSettings,
    updateWebsiteSettings,
    uploadHeroVideo,
    uploadAdministrationImage,
} = require("../controllers/websiteSettingController");

const { protect } = require("../middleware/authMiddleware");

const uploadVideo = require("../middleware/videoUploadMiddleware");
const uploadAdministrationImageFile = require("../middleware/administrationImageUpload");

// ======================================
// Public
// ======================================

router.get("/", getWebsiteSettings);

// ======================================
// Admin
// ======================================

router.put(
    "/",
    protect,
    updateWebsiteSettings
);

// Upload Hero Video
router.put(
    "/hero-video",
    protect,
    uploadVideo.single("heroVideo"),
    uploadHeroVideo
);

// Upload Administration reporting structure image
router.put(
    "/administration-image",
    protect,
    uploadAdministrationImageFile,
    uploadAdministrationImage
);

module.exports = router;