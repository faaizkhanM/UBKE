const WebsiteSetting = require("../models/WebsiteSetting");

const cloudinary = require("../config/cloudinary");

const fs = require("fs");

// ======================================
// Get Website Settings
// ======================================

exports.getWebsiteSettings = async (req, res) => {

    try {

        let settings = await WebsiteSetting.findOne();

        if (!settings) {

            settings = await WebsiteSetting.create({});

        }

        // Always revalidate so browser/proxy caches never serve old image URLs
        res.set("Cache-Control", "no-cache");

        res.status(200).json({

            success: true,

            settings,

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,

            message: err.message,

        });

    }

};

// ======================================
// Update Website Settings
// ======================================

exports.updateWebsiteSettings = async (req, res) => {

    try {

        let settings = await WebsiteSetting.findOne();

        if (!settings) {

            settings = await WebsiteSetting.create({});

        }

        settings.heroStats =
            req.body.heroStats || settings.heroStats;

        settings.aboutStats =
            req.body.aboutStats || settings.aboutStats;

        settings.projectStats =
            req.body.projectStats || settings.projectStats;

        settings.footer =
            req.body.footer || settings.footer;

        await settings.save();

        res.status(200).json({

            success: true,

            message: "Website settings updated successfully.",

            settings,

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,

            message: err.message,

        });

    }

};

// ======================================
// Upload Hero Video
// ======================================

exports.uploadHeroVideo = async (req, res) => {

    try {

        if (!req.file) {

            return res.status(400).json({

                success: false,

                message: "Please select a video.",

            });

        }

        let settings = await WebsiteSetting.findOne();

        if (!settings) {

            settings = await WebsiteSetting.create({});

        }

        // Delete old video

        if (

            settings.heroVideo &&

            settings.heroVideo.public_id

        ) {

            await cloudinary.uploader.destroy(

                settings.heroVideo.public_id,

                {

                    resource_type: "video",

                }

            );

        }

        // Upload new video

        const result = await cloudinary.uploader.upload(

            req.file.path,

            {

                folder: "United-Bulaqi-Khel/hero-video",

                resource_type: "video",

            }

        );

        // Remove local file

        fs.unlinkSync(req.file.path);

        settings.heroVideo = {

            url: result.secure_url,

            public_id: result.public_id,

        };

        await settings.save();

        res.status(200).json({

            success: true,

            message: "Hero video uploaded successfully.",

            heroVideo: settings.heroVideo,

        });

    }

    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message: err.message,

        });

    }

};

// ======================================
// Upload Administration Image
// ======================================

const destroyImage = async (public_id) => {

    if (!public_id) return;

    try {

        await cloudinary.uploader.destroy(public_id);

    }

    catch (err) {

        console.error("Failed to delete Cloudinary image:", err);

    }

};

exports.uploadAdministrationImage = async (req, res) => {

    if (!req.file) {

        return res.status(400).json({

            success: false,

            message: "Please select an image.",

        });

    }

    // Cloudinary gives every upload a new public_id, so the URL always changes
    const newImage = {

        url: req.file.path,

        public_id: req.file.filename,

    };

    try {

        let settings = await WebsiteSetting.findOne();

        if (!settings) {

            settings = await WebsiteSetting.create({});

        }

        const oldPublicId = settings.administrationImage?.public_id;

        settings.administrationImage = newImage;

        await settings.save();

        // Delete the old image only once the new one is saved
        await destroyImage(oldPublicId);

        res.status(200).json({

            success: true,

            message: "Administration image updated successfully.",

            administrationImage: settings.administrationImage,

        });

    }

    catch (err) {

        console.error(err);

        await destroyImage(newImage.public_id);

        res.status(500).json({

            success: false,

            message: err.message,

        });

    }

};
