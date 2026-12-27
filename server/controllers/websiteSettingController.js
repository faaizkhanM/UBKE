const WebsiteSetting = require("../models/WebsiteSetting");

const cloudinary = require("../config/cloudinary");
const destroyImage = require("../utils/destroyImage");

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

// ======================================
// Update Chairman's Section
// ======================================

exports.updateChairmanSection = async (req, res) => {

    try {

        const body = req.body || {};

        const settings =
            (await WebsiteSetting.findOne()) || new WebsiteSetting();

        const section = settings.chairmanSection;

        for (const key of ["heading", "name", "title", "message"]) {

            if (body[key] !== undefined) section[key] = body[key];

        }

        if (!section.heading?.trim() || !section.name?.trim()) {

            await destroyImage(req.file?.filename);

            return res.status(400).json({

                success: false,

                message: "Heading and name are required.",

            });

        }

        if (body.visible !== undefined) {

            section.visible = String(body.visible) === "true";

        }

        const oldPublicId = section.image?.public_id;

        const imageChanged = Boolean(req.file) || body.removeImage === "true";

        if (imageChanged) {

            section.image = {

                url: req.file?.path || "",

                public_id: req.file?.filename || "",

            };

        }

        section.saved = true;

        await settings.save();

        if (imageChanged) await destroyImage(oldPublicId);

        res.status(200).json({

            success: true,

            message: "Chairman's Section saved successfully.",

            chairmanSection: settings.chairmanSection,

        });

    }

    catch (err) {

        console.error(err);

        await destroyImage(req.file?.filename);

        res.status(500).json({

            success: false,

            message: err.message,

        });

    }

};

// ======================================
// Delete Chairman's Section
// Clears the content and hides it until it is saved again
// ======================================

exports.deleteChairmanSection = async (req, res) => {

    try {

        const settings =
            (await WebsiteSetting.findOne()) || new WebsiteSetting();

        const oldPublicId = settings.chairmanSection.image?.public_id;

        settings.chairmanSection = {

            saved: true,

            visible: false,

        };

        await settings.save();

        await destroyImage(oldPublicId);

        res.status(200).json({

            success: true,

            message: "Chairman's Section deleted successfully.",

            chairmanSection: settings.chairmanSection,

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
